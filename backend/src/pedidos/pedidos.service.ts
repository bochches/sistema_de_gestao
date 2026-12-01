import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { ItemCardapio, TipoItem } from '../itens-cardapio/item-cardapio.entity';
import { CriarPedidoDto } from './dto/criar-pedido.dto';
import { Pedido, StatusPedido, TipoPedido } from './pedido.entity';
import { PedidoStatusLog } from './pedido-status-log.entity';

const FUSO = 'America/Recife';
const centavos = (v: string) => Math.round(Number(v) * 100);
const emReais = (c: number) => (c / 100).toFixed(2);
const hoje = () => new Date().toLocaleDateString('sv-SE', { timeZone: FUSO }); // AAAA-MM-DD

const erro422 = (codigo: string, mensagem: string) =>
  new UnprocessableEntityException({ codigo, mensagem });

const TRANSICOES: Record<StatusPedido, StatusPedido[]> = {
  [StatusPedido.RECEBIDO]: [StatusPedido.EM_PREPARACAO, StatusPedido.CANCELADO],
  [StatusPedido.EM_PREPARACAO]: [StatusPedido.PRONTO, StatusPedido.CANCELADO],
  [StatusPedido.PRONTO]: [StatusPedido.ENTREGUE, StatusPedido.CANCELADO],
  [StatusPedido.ENTREGUE]: [],
  [StatusPedido.CANCELADO]: [],
};

@Injectable()
export class PedidosService {
  constructor(
    @InjectRepository(Pedido) private pedidos: Repository<Pedido>,
    private dataSource: DataSource,
  ) {}

  /** Retorna o pedido e se ele foi criado agora (true) ou já existia (false). */
  async criar(
    dto: CriarPedidoDto,
    usuarioId: string,
  ): Promise<{ pedido: Pedido; criado: boolean }> {
    for (let tentativa = 0; tentativa < 3; tentativa++) {
      // 1. Reenvio do mesmo pedido (modo offline): não duplica
      const existente = await this.buscarCompleto(dto.id);
      if (existente) return this.resolverReenvio(existente, dto);

      // 2. Regras que não dependem do banco
      this.validarRegras(dto);

      // 3. Criação em transação
      try {
        await this.dataSource.transaction((m) => this.gravar(m, dto, usuarioId));
        const pedido = await this.buscarCompleto(dto.id);
        return { pedido: pedido!, criado: true };
      } catch (e: any) {
        // 23505 = violação de unicidade (outro pedido pegou o mesmo número do dia)
        if (e?.code === '23505' && tentativa < 2) continue;
        throw e;
      }
    }
    throw new ConflictException({
      codigo: 'CONFLITO_NUMERO_PEDIDO',
      mensagem: 'Não foi possível gerar o número do pedido. Tente novamente.',
    });
  }

  // ---------- regras simples ----------
  private validarRegras(dto: CriarPedidoDto) {
    if (!dto.itens || dto.itens.length === 0) {
      throw erro422('SEM_ITENS', 'O pedido precisa ter pelo menos um item.');
    }
    if (dto.itens.some((i) => i.quantidade < 1)) {
      throw erro422('QUANTIDADE_INVALIDA', 'A quantidade de cada item deve ser maior que zero.');
    }
    if (dto.tipo === TipoPedido.ENTREGA && !dto.endereco?.trim()) {
      throw erro422('ENDERECO_OBRIGATORIO', 'O endereço é obrigatório para pedidos de entrega.');
    }
  }

  // ---------- gravação (dentro da transação) ----------
  private async gravar(m: DataSource['manager'], dto: CriarPedidoDto, usuarioId: string) {
    // Busca no cardápio todos os itens citados (tamanhos e extras)
    const ids = new Set<string>();
    dto.itens.forEach((i) => {
      ids.add(i.tamanhoId);
      (i.extras ?? []).forEach((x) => ids.add(x));
    });
    const encontrados = await m.find(ItemCardapio, { where: { id: In([...ids]) } });
    const cardapio = new Map(encontrados.map((c) => [c.id, c]));

    // Valida e calcula o total (em centavos, para não ter erro de arredondamento)
    let total = 0;
    const itens = dto.itens.map((item) => {
      const tamanho = cardapio.get(item.tamanhoId);
      if (!tamanho || !tamanho.ativo || tamanho.tipo !== TipoItem.TAMANHO) {
        throw erro422('TAMANHO_INVALIDO', 'Tamanho inexistente, inativo ou de tipo incorreto.');
      }
      const extras = [...new Set(item.extras ?? [])].map((id) => {
        const e = cardapio.get(id);
        if (!e || !e.ativo || e.tipo === TipoItem.TAMANHO) {
          throw erro422('EXTRA_INVALIDO', 'Complemento ou adicional inexistente ou inativo.');
        }
        return e;
      });
      const porUnidade =
        centavos(tamanho.preco) + extras.reduce((soma, e) => soma + centavos(e.preco), 0);
      total += porUnidade * item.quantidade;
      return { tamanho, quantidade: item.quantidade, extras };
    });

    // Número sequencial do dia (a fila de atendimento)
    const dataDia = hoje();
    const r = await m
      .createQueryBuilder(Pedido, 'p')
      .select('COALESCE(MAX(p.numeroDia), 0)', 'max')
      .where('p.dataDia = :dataDia', { dataDia })
      .getRawOne();
    const numeroDia = Number(r.max) + 1;

    // Pedido + itens + extras (os preços são copiados do cardápio neste momento)
    const pedido = m.create(Pedido, {
      id: dto.id,
      dataDia,
      numeroDia,
      clienteNome: dto.clienteNome.trim(),
      canal: dto.canal,
      tipo: dto.tipo,
      endereco: dto.endereco?.trim() || null,
      status: StatusPedido.RECEBIDO,
      total: emReais(total),
      criadoPor: { id: usuarioId } as any,
      itens: itens.map((i) => ({
        tamanho: i.tamanho,
        quantidade: i.quantidade,
        precoUnitario: i.tamanho.preco,
        extras: i.extras.map((e) => ({ itemCardapio: e, preco: e.preco })),
      })) as any,
    });
    await m.save(pedido);

    // Primeiro registro do histórico de status
    await m.save(
      m.create(PedidoStatusLog, {
        pedido: { id: dto.id } as any,
        status: StatusPedido.RECEBIDO,
        usuario: { id: usuarioId } as any,
      }),
    );
  }

  // ---------- idempotência ----------
  private resolverReenvio(existente: Pedido, dto: CriarPedidoDto) {
    if (this.assinaturaPedido(existente) !== this.assinaturaDto(dto)) {
      throw new ConflictException({
        codigo: 'ID_COM_CONTEUDO_DIFERENTE',
        mensagem: 'Já existe um pedido com este id e conteúdo diferente.',
      });
    }
    return { pedido: existente, criado: false };
  }

  private ordenar(itens: { t: string; q: number; x: string[] }[]) {
    return itens.sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
  }

  private assinaturaDto(d: CriarPedidoDto) {
    return JSON.stringify({
      c: d.clienteNome.trim(),
      canal: d.canal,
      tipo: d.tipo,
      e: (d.endereco ?? '').trim(),
      i: this.ordenar(
        d.itens.map((i) => ({
          t: i.tamanhoId,
          q: i.quantidade,
          x: [...new Set(i.extras ?? [])].sort(),
        })),
      ),
    });
  }

  private assinaturaPedido(p: Pedido) {
    return JSON.stringify({
      c: p.clienteNome,
      canal: p.canal,
      tipo: p.tipo,
      e: (p.endereco ?? '').trim(),
      i: this.ordenar(
        p.itens.map((i) => ({
          t: i.tamanho.id,
          q: i.quantidade,
          x: i.extras.map((x) => x.itemCardapio.id).sort(),
        })),
      ),
    });
  }

  // ---------- mudança de status ----------
  async mudarStatus(id: string, novoStatus: StatusPedido, usuarioId: string) {
    await this.dataSource.transaction(async (m) => {
      // trava a linha do pedido para duas mudanças simultâneas não se atropelarem
      const pedido = await m.findOne(Pedido, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!pedido) {
        throw new NotFoundException({
          codigo: 'PEDIDO_NAO_ENCONTRADO',
          mensagem: 'Pedido não encontrado.',
        });
      }
      if (!TRANSICOES[pedido.status].includes(novoStatus)) {
        throw new ConflictException({
          codigo: 'TRANSICAO_INVALIDA',
          mensagem: `Não é possível ir de '${pedido.status}' para '${novoStatus}'.`,
        });
      }
      pedido.status = novoStatus;
      await m.save(pedido);
      await m.save(
        m.create(PedidoStatusLog, {
          pedido: { id } as any,
          status: novoStatus,
          usuario: { id: usuarioId } as any,
        }),
      );
    });
    return this.buscarCompleto(id);
  }

  // ---------- listagem ----------
  listar(filtros: { data?: string; status?: StatusPedido; tipo?: TipoPedido }) {
    const where: any = {};
    if (filtros.data) where.dataDia = filtros.data;
    if (filtros.status) where.status = filtros.status;
    if (filtros.tipo) where.tipo = filtros.tipo;
    return this.pedidos.find({
      where,
      order: { dataDia: 'ASC', numeroDia: 'ASC' }, // ordem de chegada: o mais antigo primeiro
      relations: { itens: { tamanho: true, extras: { itemCardapio: true } } },
    });
  }

  async buscarOuFalhar(id: string) {
    const pedido = await this.buscarCompleto(id);
    if (!pedido) {
      throw new NotFoundException({
        codigo: 'PEDIDO_NAO_ENCONTRADO',
        mensagem: 'Pedido não encontrado.',
      });
    }
    return pedido;
  }

  // ---------- consulta ----------
  buscarCompleto(id: string) {
    return this.pedidos.findOne({
      where: { id },
      relations: { itens: { tamanho: true, extras: { itemCardapio: true } } },
    });
  }
}