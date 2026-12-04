import { INestApplication } from '@nestjs/common';
import { api, criarApp, login, novoId, prepararBanco } from './utils';

describe('Estoque: insumos, movimentações e alertas (integração)', () => {
  let app: INestApplication;
  let cardapio: Record<string, string>;
  let admin: ReturnType<typeof api>;
  let func: ReturnType<typeof api>;

  const criarInsumo = (dados: Record<string, unknown>) => admin.post('/insumos').send(dados);
  const movimentar = (id: string, dados: Record<string, unknown>) =>
    admin.post(`/insumos/${id}/movimentacoes`).send(dados);

  beforeAll(async () => {
    cardapio = await prepararBanco();
    app = await criarApp();
    admin = api(app, await login(app, 'admin'));
    func = api(app, await login(app, 'funcionario'));
  });
  afterAll(() => app.close());

  it('funcionário não acessa o estoque (403)', async () => {
    await func.get('/insumos').expect(403);
    await func.get('/insumos/alertas').expect(403);
    await func.post('/insumos').send({ nome: 'X', unidade: 'kg', quantidadeMinima: 1 }).expect(403);
  });

  describe('cadastro', () => {
    it('cria insumo com saldo inicial e registra a entrada', async () => {
      const r = await criarInsumo({
        nome: 'Granola',
        unidade: 'kg',
        quantidadeAtual: 5,
        quantidadeMinima: 2,
      }).expect(201);
      expect(r.body).toMatchObject({
        nome: 'Granola',
        quantidadeAtual: '5.000',
        quantidadeMinima: '2.000',
        ativo: true,
        emAlerta: false,
      });

      const movs = await admin.get(`/insumos/${r.body.id}/movimentacoes`).expect(200);
      expect(movs.body).toHaveLength(1);
      expect(movs.body[0]).toMatchObject({
        tipo: 'entrada',
        quantidade: '5.000',
        usuario: { nome: 'Charles' },
      });
    });

    it('nome repetido gera 409 (sem diferenciar maiúsculas)', async () => {
      const r = await criarInsumo({ nome: 'GRANOLA', unidade: 'kg', quantidadeMinima: 1 }).expect(409);
      expect(r.body.erro.codigo).toBe('INSUMO_DUPLICADO');
    });

    it.each([
      [{ nome: 'Açúcar', unidade: 'kg', quantidadeMinima: -1 }],
      [{ nome: 'Açúcar', unidade: 'litro', quantidadeMinima: 1 }],
      [{ nome: '', unidade: 'kg', quantidadeMinima: 1 }],
      [{ nome: 'Açúcar', unidade: 'kg', quantidadeMinima: 1.2345 }],
    ])('dados inválidos geram 400: %j', async (dados) => {
      await criarInsumo(dados).expect(400);
    });

    it('lista em ordem alfabética com indicador de alerta', async () => {
      await criarInsumo({ nome: 'Açaí', unidade: 'L', quantidadeMinima: 10 }).expect(201);
      const r = await admin.get('/insumos').expect(200);
      expect(r.body.map((i: any) => i.nome)).toEqual(['Açaí', 'Granola']);
      expect(r.body[0].emAlerta).toBe(true);
    });

    it('PATCH não altera o saldo diretamente (só por movimentação)', async () => {
      const { body } = await criarInsumo({
        nome: 'Banana',
        unidade: 'kg',
        quantidadeAtual: 3,
        quantidadeMinima: 1,
      }).expect(201);
      const r = await admin
        .patch(`/insumos/${body.id}`)
        .send({ quantidadeAtual: 999, quantidadeMinima: 4, unidade: 'un' })
        .expect(200);
      expect(r.body).toMatchObject({
        quantidadeAtual: '3.000',
        quantidadeMinima: '4.000',
        unidade: 'un',
        emAlerta: true,
      });
    });

    it('insumo inexistente gera 404', async () => {
      const r = await admin.get(`/insumos/${novoId()}`).expect(404);
      expect(r.body.erro.codigo).toBe('INSUMO_NAO_ENCONTRADO');
    });
  });

  describe('movimentações', () => {
    let id: string;
    beforeAll(async () => {
      const r = await criarInsumo({
        nome: 'Leite condensado',
        unidade: 'un',
        quantidadeAtual: 10,
        quantidadeMinima: 3,
      }).expect(201);
      id = r.body.id;
    });

    it('entrada soma ao saldo', async () => {
      const r = await movimentar(id, { tipo: 'entrada', quantidade: 2.5 }).expect(201);
      expect(r.body.insumo.quantidadeAtual).toBe('12.500');
      expect(r.body.movimentacao).toMatchObject({ tipo: 'entrada', quantidade: '2.500' });
    });

    it('saída que deixaria o saldo negativo gera 422 e não altera nada', async () => {
      const r = await movimentar(id, { tipo: 'saida', quantidade: 13 }).expect(422);
      expect(r.body.erro.codigo).toBe('SALDO_NEGATIVO');
      const atual = await admin.get(`/insumos/${id}`).expect(200);
      expect(atual.body.quantidadeAtual).toBe('12.500');
    });

    it('saída que cruza o mínimo coloca o insumo nos alertas', async () => {
      const r = await movimentar(id, { tipo: 'saida', quantidade: 10 }).expect(201);
      expect(r.body.insumo).toMatchObject({ quantidadeAtual: '2.500', emAlerta: true });

      const alertas = await admin.get('/insumos/alertas').expect(200);
      const item = alertas.body.find((i: any) => i.id === id);
      expect(item).toMatchObject({ emAlerta: true, faltaParaMinimo: '0.500' });
    });

    it('ajuste negativo corrige a contagem', async () => {
      const r = await movimentar(id, { tipo: 'ajuste', quantidade: -0.5 }).expect(201);
      expect(r.body.insumo.quantidadeAtual).toBe('2.000');
    });

    it('quantidade zero gera 400 e entrada negativa gera 422', async () => {
      await movimentar(id, { tipo: 'ajuste', quantidade: 0 }).expect(400);
      const r = await movimentar(id, { tipo: 'entrada', quantidade: -1 }).expect(422);
      expect(r.body.erro.codigo).toBe('QUANTIDADE_INVALIDA');
    });

    it('saída pode ser ligada a um pedido existente', async () => {
      const pedido = await func
        .post('/pedidos')
        .send({
          id: novoId(),
          clienteNome: 'Ana',
          canal: 'balcao',
          tipo: 'retirada',
          itens: [{ tamanhoId: cardapio.P, quantidade: 1 }],
        })
        .expect(201);

      const r = await movimentar(id, {
        tipo: 'saida',
        quantidade: 1,
        pedidoId: pedido.body.id,
      }).expect(201);
      expect(r.body.movimentacao.pedidoId).toBe(pedido.body.id);

      const inexistente = await movimentar(id, {
        tipo: 'saida',
        quantidade: 1,
        pedidoId: novoId(),
      }).expect(422);
      expect(inexistente.body.erro.codigo).toBe('PEDIDO_INVALIDO');
    });

    it('histórico mostra todas as movimentações, da mais recente para a mais antiga', async () => {
      const r = await admin.get(`/insumos/${id}/movimentacoes`).expect(200);
      expect(r.body.map((m: any) => m.quantidade)).toEqual([
        '-1.000',
        '-0.500',
        '-10.000',
        '2.500',
        '10.000',
      ]);
      // a soma das movimentações bate com o saldo
      const soma = r.body.reduce((s: number, m: any) => s + Number(m.quantidade), 0);
      const atual = await admin.get(`/insumos/${id}`).expect(200);
      expect(soma.toFixed(3)).toBe(atual.body.quantidadeAtual);
    });

    it('saídas simultâneas nunca deixam o saldo negativo', async () => {
      const { body } = await criarInsumo({
        nome: 'Copo 500ml',
        unidade: 'un',
        quantidadeAtual: 5,
        quantidadeMinima: 0,
      }).expect(201);

      const respostas = await Promise.all(
        Array.from({ length: 10 }, () => movimentar(body.id, { tipo: 'saida', quantidade: 1 })),
      );

      const status = respostas.map((r) => r.status).sort((a, b) => a - b);
      expect(status).toEqual([...Array(5).fill(201), ...Array(5).fill(422)]);
      const final = await admin.get(`/insumos/${body.id}`).expect(200);
      expect(final.body.quantidadeAtual).toBe('0.000');
    });
  });

  describe('alertas e desativação', () => {
    it('alerta inclui saldo igual ao mínimo e ordena pelo mais crítico', async () => {
      await criarInsumo({ nome: 'Farinha láctea', unidade: 'kg', quantidadeAtual: 1, quantidadeMinima: 1 }).expect(201);
      const r = await admin.get('/insumos/alertas').expect(200);
      const faltas = r.body.map((i: any) => Number(i.faltaParaMinimo));
      expect(faltas).toEqual([...faltas].sort((a, b) => b - a));
      expect(r.body.some((i: any) => i.nome === 'Farinha láctea')).toBe(true);
      expect(r.body.some((i: any) => i.nome === 'Granola')).toBe(false); // 5 > 2
    });

    it('insumo desativado sai dos alertas e não aceita movimentação', async () => {
      const { body } = await criarInsumo({ nome: 'Paçoca', unidade: 'g', quantidadeMinima: 100 }).expect(201);
      let alertas = await admin.get('/insumos/alertas').expect(200);
      expect(alertas.body.some((i: any) => i.id === body.id)).toBe(true);

      await admin.delete(`/insumos/${body.id}`).expect(204);

      alertas = await admin.get('/insumos/alertas').expect(200);
      expect(alertas.body.some((i: any) => i.id === body.id)).toBe(false);
      const r = await movimentar(body.id, { tipo: 'entrada', quantidade: 1 }).expect(422);
      expect(r.body.erro.codigo).toBe('INSUMO_INATIVO');

      const inativos = await admin.get('/insumos?ativo=false').expect(200);
      expect(inativos.body.map((i: any) => i.id)).toContain(body.id);
    });
  });
});
