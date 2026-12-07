import { ConflictException, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { ItemCardapio, TipoItem } from '../itens-cardapio/item-cardapio.entity';
import { CriarPedidoDto } from './dto/criar-pedido.dto';
import { Canal, Pedido, StatusPedido, TipoPedido } from './pedido.entity';
import { PedidosService, TRANSICOES } from './pedidos.service';

// ---------- dados de apoio ----------
const ID_PEDIDO = '11111111-1111-4111-8111-111111111111';
const USUARIO = '22222222-2222-4222-8222-222222222222';

const item = (id: string, nome: string, tipo: TipoItem, preco: string, ativo = true) =>
  ({ id, nome, tipo, preco, ativo }) as ItemCardapio;

const G = item('a0000000-0000-4000-8000-000000000001', 'G', TipoItem.TAMANHO, '20.00');
const P = item('a0000000-0000-4000-8000-000000000002', 'P', TipoItem.TAMANHO, '10.00');
const GRANOLA = item('a0000000-0000-4000-8000-000000000003', 'Granola', TipoItem.COMPLEMENTO, '0.00');
const MORANGO = item('a0000000-0000-4000-8000-000000000004', 'Morango', TipoItem.ADICIONAL, '3.00');
const CARDAPIO = [G, P, GRANOLA, MORANGO];

const dtoBase = (extra: Partial<CriarPedidoDto> = {}): CriarPedidoDto => ({
  id: ID_PEDIDO,
  clienteNome: '  Maria ',
  canal: Canal.WHATSAPP,
  tipo: TipoPedido.RETIRADA,
  itens: [{ tamanhoId: G.id, quantidade: 2, extras: [GRANOLA.id, MORANGO.id] }],
  ...extra,
});

/** Pedido como viria do banco (com relações), para testar o reenvio. */
const pedidoSalvo = (dto: CriarPedidoDto, status = StatusPedido.RECEBIDO) =>
  ({
    id: dto.id,
    clienteNome: dto.clienteNome.trim(),
    canal: dto.canal,
    tipo: dto.tipo,
    endereco: dto.endereco?.trim() || null,
    status,
    itens: dto.itens.map((i) => ({
      tamanho: CARDAPIO.find((c) => c.id === i.tamanhoId),
      quantidade: i.quantidade,
      extras: (i.extras ?? []).map((x) => ({ itemCardapio: CARDAPIO.find((c) => c.id === x) })),
    })),
  }) as unknown as Pedido;

/** EntityManager falso: guarda tudo o que foi salvo para conferir depois. */
function criarManager(opcoes: { cardapio?: ItemCardapio[]; maxNumero?: number; pedido?: any } = {}) {
  const salvos: any[] = [];
  const qb: any = {
    select: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    delete: jest.fn().mockReturnThis(),
    from: jest.fn().mockReturnThis(),
    getRawOne: jest.fn().mockResolvedValue({ max: opcoes.maxNumero ?? 0 }),
    execute: jest.fn().mockResolvedValue({}),
  };
  return {
    salvos,
    qb,
    find: jest.fn().mockResolvedValue(opcoes.cardapio ?? CARDAPIO),
    findOne: jest.fn().mockResolvedValue(opcoes.pedido ?? null),
    create: jest.fn((entidade: any, dados: any) => ({ __entidade: entidade.name, ...dados })),
    save: jest.fn(async (x: any) => {
      salvos.push(x);
      return x;
    }),
    createQueryBuilder: jest.fn(() => qb),
    query: jest.fn().mockResolvedValue([]),
  };
}

function montar(manager = criarManager()) {
  const pedidos = {
    findOne: jest.fn().mockResolvedValue(null),
    find: jest.fn().mockResolvedValue([]),
    exists: jest.fn().mockResolvedValue(true),
  };
  const logs = { find: jest.fn().mockResolvedValue([]) };
  const dataSource = { transaction: jest.fn((cb: any) => cb(manager)) };
  const service = new PedidosService(pedidos as any, logs as any, dataSource as any);
  return { service, pedidos, logs, dataSource, manager };
}

const codigoDoErro = async (p: Promise<unknown>) => {
  try {
    await p;
  } catch (e: any) {
    return { tipo: e.constructor, codigo: e.getResponse().codigo };
  }
  throw new Error('era esperado um erro');
};

// ---------- testes ----------
describe('PedidosService', () => {
  describe('criar', () => {
    it('calcula o total no servidor e copia os preços do cardápio', async () => {
      const { service, manager, pedidos } = montar(criarManager({ maxNumero: 4 }));
      pedidos.findOne.mockResolvedValueOnce(null).mockResolvedValueOnce({ id: ID_PEDIDO });

      const r = await service.criar(dtoBase(), USUARIO);

      expect(r.criado).toBe(true);
      expect(manager.query.mock.calls[0][0]).toContain('pg_advisory_xact_lock');
      const pedido = manager.salvos.find((s) => s.__entidade === 'Pedido');
      // (G 20,00 + granola 0,00 + morango 3,00) x 2 = 46,00
      expect(pedido.total).toBe('46.00');
      expect(pedido.numeroDia).toBe(5);
      expect(pedido.clienteNome).toBe('Maria');
      expect(pedido.status).toBe(StatusPedido.RECEBIDO);
      expect(pedido.itens[0].precoUnitario).toBe('20.00');
      expect(pedido.itens[0].extras.map((e: any) => e.preco)).toEqual(['0.00', '3.00']);
    });

    it('registra o status inicial no histórico com o autor', async () => {
      const { service, manager, pedidos } = montar();
      pedidos.findOne.mockResolvedValueOnce(null).mockResolvedValueOnce({ id: ID_PEDIDO });

      await service.criar(dtoBase(), USUARIO);

      const log = manager.salvos.find((s) => s.__entidade === 'PedidoStatusLog');
      expect(log).toMatchObject({ status: StatusPedido.RECEBIDO, usuario: { id: USUARIO } });
    });

    it('não cobra duas vezes o mesmo extra repetido no item', async () => {
      const { service, manager, pedidos } = montar();
      pedidos.findOne.mockResolvedValueOnce(null).mockResolvedValueOnce({ id: ID_PEDIDO });
      const dto = dtoBase({
        itens: [{ tamanhoId: P.id, quantidade: 1, extras: [MORANGO.id, MORANGO.id] }],
      });

      await service.criar(dto, USUARIO);

      const pedido = manager.salvos.find((s) => s.__entidade === 'Pedido');
      expect(pedido.total).toBe('13.00');
    });

    it.each([
      ['SEM_ITENS', { itens: [] }],
      ['QUANTIDADE_INVALIDA', { itens: [{ tamanhoId: G.id, quantidade: 0 }] }],
      ['ENDERECO_OBRIGATORIO', { tipo: TipoPedido.ENTREGA, endereco: '   ' }],
      ['CLIENTE_OBRIGATORIO', { clienteNome: '   ' }],
    ])('recusa com 422 %s', async (codigo, extra) => {
      const { service } = montar();
      const erro = await codigoDoErro(service.criar(dtoBase(extra as any), USUARIO));
      expect(erro).toEqual({ tipo: UnprocessableEntityException, codigo });
    });

    it('recusa tamanho inativo', async () => {
      const { service } = montar(
        criarManager({ cardapio: [{ ...G, ativo: false }, GRANOLA, MORANGO] }),
      );
      const erro = await codigoDoErro(service.criar(dtoBase(), USUARIO));
      expect(erro.codigo).toBe('TAMANHO_INVALIDO');
    });

    it('recusa um tamanho usado como extra', async () => {
      const { service } = montar();
      const dto = dtoBase({ itens: [{ tamanhoId: G.id, quantidade: 1, extras: [P.id] }] });
      const erro = await codigoDoErro(service.criar(dto, USUARIO));
      expect(erro.codigo).toBe('EXTRA_INVALIDO');
    });

    it('reenvio com o mesmo conteúdo devolve o pedido existente sem gravar de novo', async () => {
      const { service, pedidos, dataSource } = montar();
      const dto = dtoBase();
      pedidos.findOne.mockResolvedValue(pedidoSalvo(dto));

      const r = await service.criar(dto, USUARIO);

      expect(r.criado).toBe(false);
      expect(dataSource.transaction).not.toHaveBeenCalled();
    });

    it('reenvio com extras em outra ordem continua sendo o mesmo pedido', async () => {
      const { service, pedidos } = montar();
      pedidos.findOne.mockResolvedValue(pedidoSalvo(dtoBase()));
      const dto = dtoBase({
        itens: [{ tamanhoId: G.id, quantidade: 2, extras: [MORANGO.id, GRANOLA.id] }],
      });
      await expect(service.criar(dto, USUARIO)).resolves.toMatchObject({ criado: false });
    });

    it('mesmo id com conteúdo diferente gera 409', async () => {
      const { service, pedidos } = montar();
      pedidos.findOne.mockResolvedValue(pedidoSalvo(dtoBase()));
      const erro = await codigoDoErro(service.criar(dtoBase({ clienteNome: 'João' }), USUARIO));
      expect(erro).toEqual({ tipo: ConflictException, codigo: 'ID_COM_CONTEUDO_DIFERENTE' });
    });

    it('tenta de novo quando dois pedidos disputam o mesmo número do dia', async () => {
      const { service, pedidos, dataSource } = montar();
      dataSource.transaction
        .mockRejectedValueOnce(Object.assign(new Error('dup'), { code: '23505' }))
        .mockResolvedValueOnce(undefined);
      pedidos.findOne
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({ id: ID_PEDIDO });

      const r = await service.criar(dtoBase(), USUARIO);

      expect(r.criado).toBe(true);
      expect(dataSource.transaction).toHaveBeenCalledTimes(2);
    });
  });

  describe('mudarStatus', () => {
    const casos = Object.values(StatusPedido).flatMap((de) =>
      Object.values(StatusPedido).map((para) => [de, para, TRANSICOES[de].includes(para)] as const),
    );

    it.each(casos)('%s -> %s permitido: %s', async (de, para, permitido) => {
      const manager = criarManager({ pedido: { id: ID_PEDIDO, status: de } });
      const { service } = montar(manager);
      const chamada = service.mudarStatus(ID_PEDIDO, para, USUARIO);
      if (permitido) {
        await chamada;
        expect(manager.salvos[0].status).toBe(para);
        expect(manager.salvos[1]).toMatchObject({
          __entidade: 'PedidoStatusLog',
          status: para,
          usuario: { id: USUARIO },
        });
      } else {
        const erro = await codigoDoErro(chamada);
        expect(erro).toEqual({ tipo: ConflictException, codigo: 'TRANSICAO_INVALIDA' });
        expect(manager.save).not.toHaveBeenCalled();
      }
    });

    it('trava a linha do pedido durante a mudança', async () => {
      const manager = criarManager({ pedido: { id: ID_PEDIDO, status: StatusPedido.RECEBIDO } });
      const { service } = montar(manager);
      await service.mudarStatus(ID_PEDIDO, StatusPedido.EM_PREPARACAO, USUARIO);
      expect(manager.findOne.mock.calls[0][1].lock).toEqual({ mode: 'pessimistic_write' });
    });

    it('pedido inexistente gera 404', async () => {
      const { service } = montar();
      const erro = await codigoDoErro(
        service.mudarStatus(ID_PEDIDO, StatusPedido.PRONTO, USUARIO),
      );
      expect(erro).toEqual({ tipo: NotFoundException, codigo: 'PEDIDO_NAO_ENCONTRADO' });
    });
  });

  describe('atualizar', () => {
    const recebido = () => ({
      id: ID_PEDIDO,
      status: StatusPedido.RECEBIDO,
      clienteNome: 'Maria',
      tipo: TipoPedido.RETIRADA,
      endereco: null,
      total: '46.00',
    });

    it('só permite editar pedido com status recebido', async () => {
      const manager = criarManager({ pedido: { ...recebido(), status: StatusPedido.PRONTO } });
      const { service } = montar(manager);
      const erro = await codigoDoErro(service.atualizar(ID_PEDIDO, { clienteNome: 'Ana' }));
      expect(erro).toEqual({ tipo: ConflictException, codigo: 'PEDIDO_NAO_EDITAVEL' });
    });

    it('troca os itens e recalcula o total', async () => {
      const manager = criarManager({ pedido: recebido() });
      const { service } = montar(manager);

      await service.atualizar(ID_PEDIDO, {
        itens: [{ tamanhoId: P.id, quantidade: 3, extras: [MORANGO.id] }],
      });

      expect(manager.qb.delete).toHaveBeenCalled(); // itens antigos removidos
      const novosItens: any[] = manager.salvos.find(Array.isArray) ?? [];
      expect(novosItens).toHaveLength(1);
      expect(novosItens[0]).toMatchObject({ quantidade: 3, precoUnitario: '10.00' });
      const pedido = manager.salvos.find((s) => s.id === ID_PEDIDO);
      expect(pedido.total).toBe('39.00'); // (10 + 3) x 3
    });

    it('mudar para entrega exige endereço', async () => {
      const { service } = montar(criarManager({ pedido: recebido() }));
      const erro = await codigoDoErro(
        service.atualizar(ID_PEDIDO, { tipo: TipoPedido.ENTREGA }),
      );
      expect(erro.codigo).toBe('ENDERECO_OBRIGATORIO');
    });

    it('lista de itens vazia é recusada', async () => {
      const { service } = montar(criarManager({ pedido: recebido() }));
      const erro = await codigoDoErro(service.atualizar(ID_PEDIDO, { itens: [] }));
      expect(erro.codigo).toBe('SEM_ITENS');
    });

    it('pedido inexistente gera 404', async () => {
      const { service } = montar();
      const erro = await codigoDoErro(service.atualizar(ID_PEDIDO, { clienteNome: 'Ana' }));
      expect(erro.codigo).toBe('PEDIDO_NAO_ENCONTRADO');
    });
  });

  describe('historico', () => {
    it('devolve as mudanças com o nome de quem alterou', async () => {
      const { service, logs } = montar();
      const em = new Date('2026-12-01T12:00:00Z');
      logs.find.mockResolvedValue([
        { id: 'l1', status: StatusPedido.RECEBIDO, em, usuario: { id: USUARIO, nome: 'Rose', email: 'x' } },
      ]);

      const r = await service.historico(ID_PEDIDO);

      expect(r).toEqual([
        { id: 'l1', status: StatusPedido.RECEBIDO, em, usuario: { id: USUARIO, nome: 'Rose' } },
      ]);
      expect(logs.find.mock.calls[0][0].order).toEqual({ em: 'ASC' });
    });

    it('pedido inexistente gera 404', async () => {
      const { service, pedidos } = montar();
      pedidos.exists.mockResolvedValue(false);
      await expect(service.historico(ID_PEDIDO)).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('listar', () => {
    it('ordena por ordem de chegada', async () => {
      const { service, pedidos } = montar();
      await service.listar({});
      expect(pedidos.find.mock.calls[0][0].order).toEqual({ dataDia: 'ASC', numeroDia: 'ASC' });
    });

    it('ativos=true tira entregues e cancelados da fila', async () => {
      const { service, pedidos } = montar();
      await service.listar({ ativos: true });
      const status = pedidos.find.mock.calls[0][0].where.status;
      expect(status.type).toBe('not');
      expect(status.value).toEqual([StatusPedido.ENTREGUE, StatusPedido.CANCELADO]);
    });

    it('filtro de status tem prioridade sobre ativos', async () => {
      const { service, pedidos } = montar();
      await service.listar({ ativos: true, status: StatusPedido.ENTREGUE });
      expect(pedidos.find.mock.calls[0][0].where.status).toBe(StatusPedido.ENTREGUE);
    });
  });
});
