import { ConflictException, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { Insumo } from './insumo.entity';
import { deMilesimos, estaEmAlerta, InsumosService, milesimos } from './insumos.service';
import { TipoMovimentacao } from './movimentacao-estoque.entity';

const ID = '33333333-3333-4333-8333-333333333333';
const USUARIO = '22222222-2222-4222-8222-222222222222';

const insumo = (extra: Partial<Insumo> = {}): Insumo => ({
  id: ID,
  nome: 'Granola',
  unidade: 'kg',
  quantidadeAtual: '5.000',
  quantidadeMinima: '2.000',
  ativo: true,
  ...extra,
});

function criarManager(atual: Insumo | null = insumo()) {
  const salvos: any[] = [];
  return {
    salvos,
    findOne: jest.fn().mockResolvedValue(atual),
    exists: jest.fn().mockResolvedValue(true),
    create: jest.fn((entidade: any, dados: any) => ({ __entidade: entidade.name, ...dados })),
    save: jest.fn(async (x: any) => {
      const salvo = { id: x.id ?? 'novo-id', criadoEm: new Date(), ...x };
      salvos.push(salvo);
      return salvo;
    }),
  };
}

function montar(manager = criarManager()) {
  const qb: any = {
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    getExists: jest.fn().mockResolvedValue(false),
    getMany: jest.fn().mockResolvedValue([]),
  };
  const insumos = {
    find: jest.fn().mockResolvedValue([]),
    findOneBy: jest.fn().mockResolvedValue(insumo()),
    save: jest.fn(async (x: any) => x),
    createQueryBuilder: jest.fn(() => qb),
  };
  const movimentacoes = { find: jest.fn().mockResolvedValue([]) };
  const dataSource = { transaction: jest.fn((cb: any) => cb(manager)) };
  const service = new InsumosService(insumos as any, movimentacoes as any, dataSource as any);
  return { service, insumos, movimentacoes, manager, qb };
}

const codigoDoErro = async (p: Promise<unknown>) => {
  try {
    await p;
  } catch (e: any) {
    return { tipo: e.constructor, codigo: e.getResponse().codigo };
  }
  throw new Error('era esperado um erro');
};

describe('funções de quantidade', () => {
  it('converte para milésimos sem erro de ponto flutuante', () => {
    expect(milesimos('0.1') + milesimos('0.2')).toBe(milesimos('0.3'));
    expect(deMilesimos(milesimos('1.005') - milesimos('0.005'))).toBe('1.000');
  });

  it.each([
    ['1.000', '2.000', true],
    ['2.000', '2.000', true], // igual ao mínimo também alerta
    ['2.001', '2.000', false],
    ['0.000', '0.000', true],
  ])('saldo %s com mínimo %s: alerta = %s', (atual, minima, esperado) => {
    expect(estaEmAlerta({ quantidadeAtual: atual, quantidadeMinima: minima })).toBe(esperado);
  });
});

describe('InsumosService', () => {
  describe('movimentar', () => {
    it('entrada soma ao saldo e registra a movimentação com o autor', async () => {
      const { service, manager } = montar();

      const r = await service.movimentar(
        ID,
        { tipo: TipoMovimentacao.ENTRADA, quantidade: 2.5 },
        USUARIO,
      );

      expect(r.insumo.quantidadeAtual).toBe('7.500');
      expect(r.movimentacao).toMatchObject({ tipo: 'entrada', quantidade: '2.500' });
      const mov = manager.salvos.find((s) => s.__entidade === 'MovimentacaoEstoque');
      expect(mov.usuario).toEqual({ id: USUARIO });
    });

    it('saída subtrai e é gravada com sinal negativo', async () => {
      const { service } = montar();
      const r = await service.movimentar(ID, { tipo: TipoMovimentacao.SAIDA, quantidade: 1 }, USUARIO);
      expect(r.insumo.quantidadeAtual).toBe('4.000');
      expect(r.movimentacao.quantidade).toBe('-1.000');
    });

    it('ajuste aceita valor negativo', async () => {
      const { service } = montar();
      const r = await service.movimentar(ID, { tipo: TipoMovimentacao.AJUSTE, quantidade: -0.25 }, USUARIO);
      expect(r.insumo.quantidadeAtual).toBe('4.750');
    });

    it('avisa quando a movimentação deixa o insumo em alerta', async () => {
      const { service } = montar();
      const r = await service.movimentar(ID, { tipo: TipoMovimentacao.SAIDA, quantidade: 3 }, USUARIO);
      expect(r.insumo.emAlerta).toBe(true);
    });

    it('zerar o saldo é permitido', async () => {
      const { service } = montar();
      const r = await service.movimentar(ID, { tipo: TipoMovimentacao.SAIDA, quantidade: 5 }, USUARIO);
      expect(r.insumo.quantidadeAtual).toBe('0.000');
    });

    it.each([
      [TipoMovimentacao.SAIDA, 5.001],
      [TipoMovimentacao.AJUSTE, -6],
    ])('%s que deixaria saldo negativo gera 422 e não grava', async (tipo, quantidade) => {
      const { service, manager } = montar();
      const erro = await codigoDoErro(service.movimentar(ID, { tipo, quantidade }, USUARIO));
      expect(erro).toEqual({ tipo: UnprocessableEntityException, codigo: 'SALDO_NEGATIVO' });
      expect(manager.save).not.toHaveBeenCalled();
    });

    it.each([TipoMovimentacao.ENTRADA, TipoMovimentacao.SAIDA])(
      '%s com quantidade negativa gera 422',
      async (tipo) => {
        const { service } = montar();
        const erro = await codigoDoErro(service.movimentar(ID, { tipo, quantidade: -1 }, USUARIO));
        expect(erro.codigo).toBe('QUANTIDADE_INVALIDA');
      },
    );

    it('insumo desativado não pode ser movimentado', async () => {
      const { service } = montar(criarManager(insumo({ ativo: false })));
      const erro = await codigoDoErro(
        service.movimentar(ID, { tipo: TipoMovimentacao.ENTRADA, quantidade: 1 }, USUARIO),
      );
      expect(erro.codigo).toBe('INSUMO_INATIVO');
    });

    it('insumo inexistente gera 404', async () => {
      const { service } = montar(criarManager(null));
      const erro = await codigoDoErro(
        service.movimentar(ID, { tipo: TipoMovimentacao.ENTRADA, quantidade: 1 }, USUARIO),
      );
      expect(erro).toEqual({ tipo: NotFoundException, codigo: 'INSUMO_NAO_ENCONTRADO' });
    });

    it('pedido informado precisa existir', async () => {
      const manager = criarManager();
      manager.exists.mockResolvedValue(false);
      const { service } = montar(manager);
      const erro = await codigoDoErro(
        service.movimentar(
          ID,
          { tipo: TipoMovimentacao.SAIDA, quantidade: 1, pedidoId: '44444444-4444-4444-8444-444444444444' },
          USUARIO,
        ),
      );
      expect(erro.codigo).toBe('PEDIDO_INVALIDO');
    });

    it('trava a linha do insumo durante a movimentação', async () => {
      const { service, manager } = montar();
      await service.movimentar(ID, { tipo: TipoMovimentacao.ENTRADA, quantidade: 1 }, USUARIO);
      expect(manager.findOne.mock.calls[0][1].lock).toEqual({ mode: 'pessimistic_write' });
    });
  });

  describe('criar', () => {
    it('saldo inicial gera uma movimentação de entrada', async () => {
      const { service, manager } = montar();
      const r = await service.criar(
        { nome: ' Banana ', unidade: 'kg', quantidadeAtual: 3, quantidadeMinima: 1 },
        USUARIO,
      );
      expect(r).toMatchObject({ nome: 'Banana', quantidadeAtual: '3.000', emAlerta: false });
      const mov = manager.salvos.find((s) => s.__entidade === 'MovimentacaoEstoque');
      expect(mov).toMatchObject({ tipo: 'entrada', quantidade: '3.000' });
    });

    it('sem saldo inicial não cria movimentação e já nasce em alerta', async () => {
      const { service, manager } = montar();
      const r = await service.criar({ nome: 'Leite', unidade: 'L', quantidadeMinima: 2 }, USUARIO);
      expect(r.emAlerta).toBe(true);
      expect(manager.salvos.some((s) => s.__entidade === 'MovimentacaoEstoque')).toBe(false);
    });

    it('nome repetido (sem diferenciar maiúsculas) gera 409', async () => {
      const { service, qb } = montar();
      qb.getExists.mockResolvedValue(true);
      const erro = await codigoDoErro(
        service.criar({ nome: 'GRANOLA', unidade: 'kg', quantidadeMinima: 1 }, USUARIO),
      );
      expect(erro).toEqual({ tipo: ConflictException, codigo: 'INSUMO_DUPLICADO' });
    });

    it('violação de unicidade no banco (corrida) também vira 409', async () => {
      const manager = criarManager();
      manager.save.mockRejectedValue(Object.assign(new Error('dup'), { code: '23505' }));
      const { service } = montar(manager);
      const erro = await codigoDoErro(
        service.criar({ nome: 'Granola', unidade: 'kg', quantidadeMinima: 1 }, USUARIO),
      );
      expect(erro.codigo).toBe('INSUMO_DUPLICADO');
    });
  });

  describe('atualizar', () => {
    it('altera mínimo e recalcula o alerta', async () => {
      const { service } = montar();
      const r = await service.atualizar(ID, { quantidadeMinima: 10 });
      expect(r).toMatchObject({ quantidadeMinima: '10.000', emAlerta: true });
    });

    it('renomear para um nome em uso gera 409', async () => {
      const { service, qb } = montar();
      qb.getExists.mockResolvedValue(true);
      const erro = await codigoDoErro(service.atualizar(ID, { nome: 'Banana' }));
      expect(erro.codigo).toBe('INSUMO_DUPLICADO');
    });

    it('mudar só maiúsculas/minúsculas do próprio nome é permitido', async () => {
      const { service, qb } = montar();
      qb.getExists.mockResolvedValue(true);
      await expect(service.atualizar(ID, { nome: 'GRANOLA' })).resolves.toMatchObject({
        nome: 'GRANOLA',
      });
    });

    it('insumo inexistente gera 404', async () => {
      const { service, insumos } = montar();
      insumos.findOneBy.mockResolvedValue(null);
      await expect(service.atualizar(ID, { unidade: 'g' })).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  it('desativar não apaga, só marca ativo = false', async () => {
    const { service, insumos } = montar();
    await service.desativar(ID);
    expect(insumos.save).toHaveBeenCalledWith(expect.objectContaining({ ativo: false }));
  });

  it('alertas vêm do mais crítico para o menos crítico', async () => {
    const { service, qb } = montar();
    qb.getMany.mockResolvedValue([
      insumo({ nome: 'A', quantidadeAtual: '1.000', quantidadeMinima: '2.000' }),
      insumo({ nome: 'B', quantidadeAtual: '0.000', quantidadeMinima: '5.000' }),
    ]);
    const r = await service.alertas();
    expect(r.map((i) => [i.nome, i.faltaParaMinimo])).toEqual([
      ['B', '5.000'],
      ['A', '1.000'],
    ]);
  });

  it('histórico de movimentações mostra autor e pedido', async () => {
    const { service, movimentacoes } = montar();
    movimentacoes.find.mockResolvedValue([
      {
        id: 'm1',
        tipo: 'saida',
        quantidade: '-1.000',
        pedido: { id: 'p1' },
        usuario: { id: USUARIO, nome: 'Charles' },
        criadoEm: new Date(0),
      },
    ]);
    const r = await service.listarMovimentacoes(ID);
    expect(r[0]).toMatchObject({ pedidoId: 'p1', usuario: { id: USUARIO, nome: 'Charles' } });
  });
});
