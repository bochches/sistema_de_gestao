import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, In, Not, Repository } from 'typeorm';
import { hoje } from '../common/datas';
import { ItemCardapio, TipoItem } from '../itens-cardapio/item-cardapio.entity';
import { AtualizarPedidoDto } from './dto/atualizar-pedido.dto';
import { CriarPedidoDto, ItemPedidoDto } from './dto/criar-pedido.dto';
import { PedidoItem } from './pedido-item.entity';
import { PedidoStatusLog } from './pedido-status-log.entity';
import { Pedido, StatusPedido, TipoPedido } from './pedido.entity';

const centavos = (v: string) => Math.round(Number(v) * 100);
const emReais = (c: number) => (c / 100).toFixed(2);

const erro422 = (codigo: string, mensagem: string) =>
  new UnprocessableEntityException({ codigo, mensagem });

const pedidoNaoEncontrado = () =>
  new NotFoundException({
    codigo: 'PEDIDO_NAO_ENCONTRADO',
    mensagem: 'Pedido não encontrado.',
  });

/** Status que já saíram da fila de atendimento. */
export const STATUS_FINAIS = [StatusPedido.ENTREGUE, StatusPedido.CANCELADO];

export const TRANSICOES: Record<StatusPedido, StatusPedido[]> = {
  [StatusPedido.RECEBIDO]: [StatusPedido.EM_PREPARACAO, StatusPedido.CANCELADO],
  [StatusPedido.EM_PREPARACAO]: [StatusPedido.PRONTO, StatusPedido.CANCELADO],
  [StatusPedido.PRONTO]: [StatusPedido.ENTREGUE, StatusPedido.CANCELADO],
  [StatusPedido.ENTREGUE]: [],
  [StatusPedido.CANCELADO]: [],
};

const RELACOES = { itens: { tamanho: true, extras: { itemCardapio: true } } };

@Injectable()
export class PedidosService {
  constructor(
    @InjectRepository(Pedido) private pedidos: Repository<Pedido>,
    @InjectRepository(PedidoStatusLog) private logs: Repository<PedidoStatusLog>,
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
    if (!dto.clienteNome?.trim()) {
      throw erro422('CLIENTE_OBRIGATORIO', 'O nome do cliente é obrigatório.');
    }
    this.validarItens(dto.itens);
    if (dto.tipo === TipoPedido.ENTREGA && !dto.endereco?.trim()) {
      throw erro422('ENDERECO_OBRIGATORIO', 'O endereço é obrigatório para pedidos de entrega.');
    }
  }

  private validarItens(itens: ItemPedidoDto[] | undefined) {
    if (!itens || itens.length === 0) {
      throw erro422('SEM_ITENS', 'O pedido precisa ter pelo menos um item.');
    }
    if (itens.some((i) => i.quantidade < 1)) {
      throw erro422('QUANTIDADE_INVALIDA', 'A quantidade de cada item deve ser maior que zero.');
    }
  }

  // ---------- itens e complementos ----------
  /**
   * Confere no cardápio os tamanhos e extras de cada item e calcula o total.
   * Os preços são copiados do cardápio neste momento (mudança de preço depois
   * não altera pedidos já registrados).
   */
  private async montarItens(m: EntityManager, itensDto: ItemPedidoDto[]) {
    const ids = new Set<string>();
    itensDto.forEach((i) => {
      ids.add(i.tamanhoId);
      (i.extras ?? []).forEach((x) => ids.add(x));
    });
    const encontrados = await m.find(ItemCardapio, { where: { id: In([...ids]) } });
    const cardapio = new Map(encontrados.map((c) => [c.id, c]));

    // total em centavos, para não ter erro de arredondamento
    let total = 0;
    const itens = itensDto.map((item) => {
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
      return {
        tamanho,
        quantidade: item.quantidade,
        precoUnitario: tamanho.preco,
        extras: extras.map((e) => ({ itemCardapio: e, preco: e.preco })),
      };
    });
    return { itens, total };
  }

  // ---------- gravação (dentro da transação) ----------
  private async gravar(m: EntityManager, dto: CriarPedidoDto, usuarioId: string) {
    const { itens, total } = await this.montarItens(m, dto.itens);

    // Número sequencial do dia (a fila de atendimento). O lock (liberado no fim
    // da transação) faz pedidos simultâneos pegarem números em sequência, em vez
    // de disputarem o mesmo número e caírem no erro de unicidade.
    const dataDia = hoje();
    await m.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`pedido-numero-${dataDia}`]);
    const r = await m
      .createQueryBuilder(Pedido, 'p')
      .select('COALESCE(MAX(p.numeroDia), 0)', 'max')
      .where('p.dataDia = :dataDia', { dataDia })
      .getRawOne();
    const numeroDia = Number(r.max) + 1;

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
      itens: itens as any,
    });
    await m.save(pedido);

    // Primeiro registro do histórico de status
    await this.registrarStatus(m, dto.id, StatusPedido.RECEBIDO, usuarioId);
  }

  private registrarStatus(
    m: EntityManager,
    pedidoId: string,
    status: StatusPedido,
    usuarioId: string,
  ) {
    return m.save(
      m.create(PedidoStatusLog, {
        pedido: { id: pedidoId } as any,
        status,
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
      c: (d.clienteNome ?? '').trim(),
      canal: d.canal,
      tipo: d.tipo,
      e: (d.endereco ?? '').trim(),
      i: this.ordenar(
        (d.itens ?? []).map((i) => ({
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

  // ---------- edição ----------
  /** Edita um pedido. Só é permitido enquanto o status é "recebido". */
  async atualizar(id: string, dto: AtualizarPedidoDto) {
    await this.dataSource.transaction(async (m) => {
      const pedido = await m.findOne(Pedido, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!pedido) throw pedidoNaoEncontrado();
      if (pedido.status !== StatusPedido.RECEBIDO) {
        throw new ConflictException({
          codigo: 'PEDIDO_NAO_EDITAVEL',
          mensagem: `Só é possível editar pedidos com status 'recebido' (atual: '${pedido.status}').`,
        });
      }

      if (dto.clienteNome !== undefined) {
        if (!dto.clienteNome.trim()) {
          throw erro422('CLIENTE_OBRIGATORIO', 'O nome do cliente é obrigatório.');
        }
        pedido.clienteNome = dto.clienteNome.trim();
      }
      if (dto.canal !== undefined) pedido.canal = dto.canal;
      if (dto.tipo !== undefined) pedido.tipo = dto.tipo;
      if (dto.endereco !== undefined) pedido.endereco = dto.endereco.trim() || null;
      if (pedido.tipo === TipoPedido.ENTREGA && !pedido.endereco) {
        throw erro422('ENDERECO_OBRIGATORIO', 'O endereço é obrigatório para pedidos de entrega.');
      }

      if (dto.itens !== undefined) {
        this.validarItens(dto.itens);
        const { itens, total } = await this.montarItens(m, dto.itens);
        // os extras saem junto (onDelete CASCADE)
        await m
          .createQueryBuilder()
          .delete()
          .from(PedidoItem)
          .where('pedido_id = :id', { id })
          .execute();
        await m.save(
          itens.map((i) => m.create(PedidoItem, { ...i, pedido: { id } as any } as any)),
        );
        pedido.total = emReais(total);
      }

      await m.save(pedido);
    });
    return this.buscarCompleto(id);
  }

  // ---------- mudança de status ----------
  async mudarStatus(id: string, novoStatus: StatusPedido, usuarioId: string) {
    await this.dataSource.transaction(async (m) => {
      // trava a linha do pedido para duas mudanças simultâneas não se atropelarem
      const pedido = await m.findOne(Pedido, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!pedido) throw pedidoNaoEncontrado();
      if (!TRANSICOES[pedido.status].includes(novoStatus)) {
        throw new ConflictException({
          codigo: 'TRANSICAO_INVALIDA',
          mensagem: `Não é possível ir de '${pedido.status}' para '${novoStatus}'.`,
        });
      }
      pedido.status = novoStatus;
      await m.save(pedido);
      await this.registrarStatus(m, id, novoStatus, usuarioId);
    });
    return this.buscarCompleto(id);
  }

  /** Histórico de status do pedido, do mais antigo para o mais recente. */
  async historico(id: string) {
    if (!(await this.pedidos.exists({ where: { id } }))) throw pedidoNaoEncontrado();
    const logs = await this.logs.find({
      where: { pedido: { id } },
      relations: { usuario: true },
      order: { em: 'ASC' },
    });
    return logs.map((l) => ({
      id: l.id,
      status: l.status,
      em: l.em,
      usuario: { id: l.usuario.id, nome: l.usuario.nome },
    }));
  }

  // ---------- listagem ----------
  listar(filtros: {
    data?: string;
    status?: StatusPedido;
    tipo?: TipoPedido;
    ativos?: boolean;
  }) {
    const where: any = {};
    if (filtros.data) where.dataDia = filtros.data;
    if (filtros.status) where.status = filtros.status;
    else if (filtros.ativos) where.status = Not(In(STATUS_FINAIS));
    if (filtros.tipo) where.tipo = filtros.tipo;
    return this.pedidos.find({
      where,
      order: { dataDia: 'ASC', numeroDia: 'ASC' }, // ordem de chegada: o mais antigo primeiro
      relations: RELACOES,
    });
  }

  async buscarOuFalhar(id: string) {
    const pedido = await this.buscarCompleto(id);
    if (!pedido) throw pedidoNaoEncontrado();
    return pedido;
  }

  // ---------- consulta ----------
  buscarCompleto(id: string) {
    return this.pedidos.findOne({ where: { id }, relations: RELACOES });
  }
}
