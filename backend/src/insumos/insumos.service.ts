import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { Pedido } from '../pedidos/pedido.entity';
import { AtualizarInsumoDto } from './dto/atualizar-insumo.dto';
import { CriarInsumoDto } from './dto/criar-insumo.dto';
import { CriarMovimentacaoDto } from './dto/criar-movimentacao.dto';
import { Insumo } from './insumo.entity';
import { MovimentacaoEstoque, TipoMovimentacao } from './movimentacao-estoque.entity';

// Quantidades têm 3 casas decimais: as contas são feitas em milésimos (inteiros)
// para não acumular erro de ponto flutuante.
export const milesimos = (v: string | number) => Math.round(Number(v) * 1000);
export const deMilesimos = (m: number) => (m / 1000).toFixed(3);

const erro422 = (codigo: string, mensagem: string) =>
  new UnprocessableEntityException({ codigo, mensagem });

const insumoNaoEncontrado = () =>
  new NotFoundException({ codigo: 'INSUMO_NAO_ENCONTRADO', mensagem: 'Insumo não encontrado.' });

const insumoDuplicado = (nome: string) =>
  new ConflictException({
    codigo: 'INSUMO_DUPLICADO',
    mensagem: `Já existe um insumo chamado "${nome}".`,
  });

/** Saldo menor ou igual ao mínimo = alerta (critério da H07). */
export const estaEmAlerta = (i: Pick<Insumo, 'quantidadeAtual' | 'quantidadeMinima'>) =>
  milesimos(i.quantidadeAtual) <= milesimos(i.quantidadeMinima);

export type InsumoComAlerta = Insumo & { emAlerta: boolean };
const comAlerta = (i: Insumo): InsumoComAlerta => ({ ...i, emAlerta: i.ativo && estaEmAlerta(i) });

@Injectable()
export class InsumosService {
  constructor(
    @InjectRepository(Insumo) private insumos: Repository<Insumo>,
    @InjectRepository(MovimentacaoEstoque) private movimentacoes: Repository<MovimentacaoEstoque>,
    private dataSource: DataSource,
  ) {}

  // ---------- cadastro ----------
  async listar(ativo?: boolean) {
    const where: any = {};
    if (ativo !== undefined) where.ativo = ativo;
    const lista = await this.insumos.find({ where, order: { nome: 'ASC' } });
    return lista.map(comAlerta);
  }

  async buscar(id: string) {
    return comAlerta(await this.buscarOuFalhar(id));
  }

  async criar(dto: CriarInsumoDto, usuarioId: string) {
    const nome = dto.nome.trim();
    if (!nome) throw erro422('NOME_OBRIGATORIO', 'O nome do insumo é obrigatório.');
    if (await this.nomeEmUso(nome)) throw insumoDuplicado(nome);

    const inicial = milesimos(dto.quantidadeAtual ?? 0);
    try {
      const insumo = await this.dataSource.transaction(async (m) => {
        const salvo = await m.save(
          m.create(Insumo, {
            nome,
            unidade: dto.unidade,
            quantidadeAtual: deMilesimos(inicial),
            quantidadeMinima: deMilesimos(milesimos(dto.quantidadeMinima)),
            ativo: true,
          }),
        );
        // saldo inicial também fica registrado como movimentação (autor e data)
        if (inicial > 0) {
          await this.registrarMovimentacao(m, salvo.id, TipoMovimentacao.ENTRADA, inicial, usuarioId);
        }
        return salvo;
      });
      return comAlerta(insumo);
    } catch (e: any) {
      if (e?.code === '23505') throw insumoDuplicado(nome); // corrida entre dois cadastros
      throw e;
    }
  }

  async atualizar(id: string, dto: AtualizarInsumoDto) {
    const insumo = await this.buscarOuFalhar(id);
    if (dto.nome !== undefined) {
      const nome = dto.nome.trim();
      if (!nome) throw erro422('NOME_OBRIGATORIO', 'O nome do insumo é obrigatório.');
      if (nome.toLowerCase() !== insumo.nome.toLowerCase() && (await this.nomeEmUso(nome))) {
        throw insumoDuplicado(nome);
      }
      insumo.nome = nome;
    }
    if (dto.unidade !== undefined) insumo.unidade = dto.unidade;
    if (dto.quantidadeMinima !== undefined) {
      insumo.quantidadeMinima = deMilesimos(milesimos(dto.quantidadeMinima));
    }
    if (dto.ativo !== undefined) insumo.ativo = dto.ativo;
    return comAlerta(await this.insumos.save(insumo));
  }

  /** Insumo nunca é apagado (movimentações antigas dependem dele): só desativado. */
  async desativar(id: string) {
    const insumo = await this.buscarOuFalhar(id);
    insumo.ativo = false;
    await this.insumos.save(insumo);
  }

  // ---------- movimentações ----------
  /**
   * Registra entrada, saída ou ajuste e atualiza o saldo na mesma transação.
   * A quantidade é gravada com sinal: positiva soma ao saldo, negativa subtrai.
   */
  async movimentar(id: string, dto: CriarMovimentacaoDto, usuarioId: string) {
    if (dto.tipo !== TipoMovimentacao.AJUSTE && dto.quantidade <= 0) {
      throw erro422(
        'QUANTIDADE_INVALIDA',
        'Em entradas e saídas a quantidade deve ser positiva. Use ajuste para corrigir para menos.',
      );
    }
    const delta =
      dto.tipo === TipoMovimentacao.SAIDA ? -milesimos(dto.quantidade) : milesimos(dto.quantidade);
    if (delta === 0) throw erro422('QUANTIDADE_INVALIDA', 'A quantidade não pode ser zero.');

    return this.dataSource.transaction(async (m) => {
      // trava o insumo: duas movimentações ao mesmo tempo não podem se perder
      const insumo = await m.findOne(Insumo, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!insumo) throw insumoNaoEncontrado();
      if (!insumo.ativo) {
        throw erro422('INSUMO_INATIVO', 'Não é possível movimentar um insumo desativado.');
      }
      if (dto.pedidoId && !(await m.exists(Pedido, { where: { id: dto.pedidoId } }))) {
        throw erro422('PEDIDO_INVALIDO', 'O pedido informado não existe.');
      }

      const novoSaldo = milesimos(insumo.quantidadeAtual) + delta;
      if (novoSaldo < 0) {
        throw erro422(
          'SALDO_NEGATIVO',
          `O saldo ficaria negativo. Saldo atual: ${insumo.quantidadeAtual} ${insumo.unidade}.`,
        );
      }
      insumo.quantidadeAtual = deMilesimos(novoSaldo);
      await m.save(insumo);

      const mov = await this.registrarMovimentacao(
        m, id, dto.tipo, delta, usuarioId, dto.pedidoId,
      );
      return {
        movimentacao: {
          id: mov.id,
          tipo: mov.tipo,
          quantidade: mov.quantidade,
          pedidoId: dto.pedidoId ?? null,
          criadoEm: mov.criadoEm,
        },
        insumo: comAlerta(insumo),
      };
    });
  }

  async listarMovimentacoes(id: string) {
    await this.buscarOuFalhar(id);
    const lista = await this.movimentacoes.find({
      where: { insumo: { id } },
      relations: { usuario: true, pedido: true },
      order: { criadoEm: 'DESC' },
    });
    return lista.map((mv) => ({
      id: mv.id,
      tipo: mv.tipo,
      quantidade: mv.quantidade,
      pedidoId: mv.pedido?.id ?? null,
      usuario: { id: mv.usuario.id, nome: mv.usuario.nome },
      criadoEm: mv.criadoEm,
    }));
  }

  // ---------- alertas ----------
  /** Insumos ativos com saldo menor ou igual ao mínimo, do mais crítico ao menos crítico. */
  async alertas() {
    const lista = await this.insumos
      .createQueryBuilder('i')
      .where('i.ativo = true')
      .andWhere('i.quantidadeAtual <= i.quantidadeMinima')
      .orderBy('i.nome', 'ASC')
      .getMany();
    const falta = (i: Insumo) => milesimos(i.quantidadeMinima) - milesimos(i.quantidadeAtual);
    return lista
      .sort((a, b) => falta(b) - falta(a)) // sort é estável: empate mantém ordem por nome
      .map((i) => ({ ...comAlerta(i), faltaParaMinimo: deMilesimos(falta(i)) }));
  }

  // ---------- auxiliares ----------
  private async buscarOuFalhar(id: string) {
    const insumo = await this.insumos.findOneBy({ id });
    if (!insumo) throw insumoNaoEncontrado();
    return insumo;
  }

  private nomeEmUso(nome: string) {
    return this.insumos
      .createQueryBuilder('i')
      .where('LOWER(i.nome) = LOWER(:nome)', { nome })
      .getExists();
  }

  private registrarMovimentacao(
    m: EntityManager,
    insumoId: string,
    tipo: TipoMovimentacao,
    deltaMilesimos: number,
    usuarioId: string,
    pedidoId?: string,
  ) {
    return m.save(
      m.create(MovimentacaoEstoque, {
        insumo: { id: insumoId } as any,
        tipo,
        quantidade: deMilesimos(deltaMilesimos),
        pedido: pedidoId ? ({ id: pedidoId } as any) : null,
        usuario: { id: usuarioId } as any,
      }),
    );
  }
}
