import { INestApplication } from '@nestjs/common';
import { api, criarApp, login, novoId, prepararBanco } from './utils';

describe('Pedidos (integração)', () => {
  let app: INestApplication;
  let cardapio: Record<string, string>;
  let func: ReturnType<typeof api>;
  let admin: ReturnType<typeof api>;

  const pedido = (extra: Record<string, unknown> = {}) => ({
    id: novoId(),
    clienteNome: 'Maria',
    canal: 'whatsapp',
    tipo: 'retirada',
    itens: [
      { tamanhoId: cardapio.G, quantidade: 2, extras: [cardapio.Granola, cardapio.Morango] },
    ],
    ...extra,
  });

  beforeAll(async () => {
    cardapio = await prepararBanco();
    app = await criarApp();
    func = api(app, await login(app, 'funcionario'));
    admin = api(app, await login(app, 'admin'));
  });
  afterAll(() => app.close());

  describe('criar (POST /pedidos)', () => {
    it('cria com itens e complementos, calcula o total e numera o dia', async () => {
      const r = await func.post('/pedidos').send(pedido()).expect(201);

      expect(r.body).toMatchObject({
        clienteNome: 'Maria',
        status: 'recebido',
        total: '46.00', // (20 + 0 + 3) x 2
        numeroDia: expect.any(Number),
      });
      expect(r.body.itens).toHaveLength(1);
      expect(r.body.itens[0]).toMatchObject({ quantidade: 2, precoUnitario: '20.00' });
      expect(r.body.itens[0].extras.map((e: any) => e.itemCardapio.nome).sort()).toEqual([
        'Granola',
        'Morango',
      ]);
    });

    it('vários itens no mesmo pedido', async () => {
      const r = await func
        .post('/pedidos')
        .send(
          pedido({
            itens: [
              { tamanhoId: cardapio.P, quantidade: 1 },
              { tamanhoId: cardapio.M, quantidade: 1, extras: [cardapio.Creme] },
            ],
          }),
        )
        .expect(201);
      expect(r.body.total).toBe('28.00'); // 10 + (15 + 3)
      expect(r.body.itens).toHaveLength(2);
    });

    it('reenvio idêntico (modo offline) devolve 200 sem duplicar', async () => {
      const dto = pedido();
      const primeiro = await func.post('/pedidos').send(dto).expect(201);
      const segundo = await func.post('/pedidos').send(dto).expect(200);
      expect(segundo.body.id).toBe(primeiro.body.id);
      expect(segundo.body.numeroDia).toBe(primeiro.body.numeroDia);
    });

    it('mesmo id com conteúdo diferente gera 409', async () => {
      const dto = pedido();
      await func.post('/pedidos').send(dto).expect(201);
      const r = await func.post('/pedidos').send({ ...dto, clienteNome: 'João' }).expect(409);
      expect(r.body.erro.codigo).toBe('ID_COM_CONTEUDO_DIFERENTE');
    });

    it('entrega sem endereço gera 422', async () => {
      const r = await func.post('/pedidos').send(pedido({ tipo: 'entrega' })).expect(422);
      expect(r.body.erro.codigo).toBe('ENDERECO_OBRIGATORIO');
    });

    it('pedido sem itens gera 422', async () => {
      const r = await func.post('/pedidos').send(pedido({ itens: [] })).expect(422);
      expect(r.body.erro.codigo).toBe('SEM_ITENS');
    });

    it('corpo malformado gera 400 com detalhes', async () => {
      const r = await func.post('/pedidos').send(pedido({ canal: 'telefone' })).expect(400);
      expect(r.body.erro.codigo).toBe('REQUISICAO_INVALIDA');
      expect(r.body.erro.detalhes.length).toBeGreaterThan(0);
    });

    it('usar um tamanho como complemento gera 422', async () => {
      const r = await func
        .post('/pedidos')
        .send(pedido({ itens: [{ tamanhoId: cardapio.P, quantidade: 1, extras: [cardapio.G] }] }))
        .expect(422);
      expect(r.body.erro.codigo).toBe('EXTRA_INVALIDO');
    });

    it('pedidos simultâneos recebem números do dia diferentes e em sequência', async () => {
      const respostas = await Promise.all(
        Array.from({ length: 10 }, () => func.post('/pedidos').send(pedido())),
      );
      expect(respostas.map((r) => r.status)).toEqual(Array(10).fill(201));
      const numeros = respostas.map((r) => r.body.numeroDia).sort((a, b) => a - b);
      expect(new Set(numeros).size).toBe(10);
      expect(numeros[9] - numeros[0]).toBe(9);
    });

    it('entregador não registra pedido (403)', async () => {
      const entregador = api(app, await login(app, 'entregador'));
      const r = await entregador.post('/pedidos').send(pedido()).expect(403);
      expect(r.body.erro.codigo).toBe('SEM_PERMISSAO');
    });
  });

  describe('consultar (GET /pedidos)', () => {
    it('lista em ordem de chegada', async () => {
      const r = await func.get('/pedidos').expect(200);
      const numeros = r.body.map((p: any) => p.numeroDia);
      expect(numeros).toEqual([...numeros].sort((a, b) => a - b));
    });

    it('busca por id com itens e extras', async () => {
      const criado = await func.post('/pedidos').send(pedido()).expect(201);
      const r = await func.get(`/pedidos/${criado.body.id}`).expect(200);
      expect(r.body.itens[0].extras).toHaveLength(2);
    });

    it('id inexistente gera 404 e id malformado gera 400', async () => {
      const r = await func.get(`/pedidos/${novoId()}`).expect(404);
      expect(r.body.erro.codigo).toBe('PEDIDO_NAO_ENCONTRADO');
      await func.get('/pedidos/abc').expect(400);
    });

    it('filtro inválido gera 400', async () => {
      const r = await func.get('/pedidos?data=2026-02-31').expect(400);
      expect(r.body.erro.codigo).toBe('FILTRO_INVALIDO');
    });

    it('entregador não acessa a lista (403)', async () => {
      const entregador = api(app, await login(app, 'entregador'));
      await entregador.get('/pedidos').expect(403);
    });
  });

  describe('status e histórico', () => {
    it('segue o fluxo recebido → em preparação → pronto → entregue com histórico', async () => {
      const { body } = await func.post('/pedidos').send(pedido()).expect(201);
      const status = (s: string) => func.patch(`/pedidos/${body.id}/status`).send({ status: s });

      const pulo = await status('pronto').expect(409);
      expect(pulo.body.erro.codigo).toBe('TRANSICAO_INVALIDA');

      await status('em_preparacao').expect(200);
      await admin.patch(`/pedidos/${body.id}/status`).send({ status: 'pronto' }).expect(200);
      const fim = await status('entregue').expect(200);
      expect(fim.body.status).toBe('entregue');

      await status('cancelado').expect(409); // entregue é final

      const h = await func.get(`/pedidos/${body.id}/historico`).expect(200);
      expect(h.body.map((x: any) => x.status)).toEqual([
        'recebido',
        'em_preparacao',
        'pronto',
        'entregue',
      ]);
      expect(h.body.map((x: any) => x.usuario.nome)).toEqual(['Rose', 'Rose', 'Charles', 'Rose']);
      const horas = h.body.map((x: any) => Date.parse(x.em));
      expect(horas).toEqual([...horas].sort((a, b) => a - b));
    });

    it('status inexistente gera 400', async () => {
      const { body } = await func.post('/pedidos').send(pedido()).expect(201);
      await func.patch(`/pedidos/${body.id}/status`).send({ status: 'pago' }).expect(400);
    });

    it('ativos=true tira entregues e cancelados da fila, mas eles continuam consultáveis', async () => {
      const { body } = await func.post('/pedidos').send(pedido()).expect(201);
      await func.delete(`/pedidos/${body.id}`).expect(204);

      const ativos = await func.get('/pedidos?ativos=true').expect(200);
      expect(ativos.body.every((p: any) => !['entregue', 'cancelado'].includes(p.status))).toBe(true);
      expect(ativos.body.some((p: any) => p.id === body.id)).toBe(false);

      const cancelados = await func.get('/pedidos?status=cancelado').expect(200);
      expect(cancelados.body.some((p: any) => p.id === body.id)).toBe(true);
    });

    it('histórico de pedido inexistente gera 404', async () => {
      await func.get(`/pedidos/${novoId()}/historico`).expect(404);
    });
  });

  describe('editar e cancelar', () => {
    it('edita cliente, tipo, endereço e itens enquanto está recebido', async () => {
      const { body } = await func.post('/pedidos').send(pedido()).expect(201);

      const r = await func
        .patch(`/pedidos/${body.id}`)
        .send({
          clienteNome: 'Maria Souza',
          tipo: 'entrega',
          endereco: 'Rua A, 10',
          itens: [{ tamanhoId: cardapio.M, quantidade: 1, extras: [cardapio.Banana] }],
        })
        .expect(200);

      expect(r.body).toMatchObject({
        clienteNome: 'Maria Souza',
        tipo: 'entrega',
        endereco: 'Rua A, 10',
        total: '15.00',
        numeroDia: body.numeroDia, // a posição na fila não muda
      });
      expect(r.body.itens).toHaveLength(1);
      expect(r.body.itens[0].extras[0].itemCardapio.nome).toBe('Banana');
    });

    it('trocar para entrega sem endereço gera 422', async () => {
      const { body } = await func.post('/pedidos').send(pedido()).expect(201);
      const r = await func.patch(`/pedidos/${body.id}`).send({ tipo: 'entrega' }).expect(422);
      expect(r.body.erro.codigo).toBe('ENDERECO_OBRIGATORIO');
    });

    it('não edita depois que entrou em preparação (409)', async () => {
      const { body } = await func.post('/pedidos').send(pedido()).expect(201);
      await func.patch(`/pedidos/${body.id}/status`).send({ status: 'em_preparacao' }).expect(200);
      const r = await func.patch(`/pedidos/${body.id}`).send({ clienteNome: 'Ana' }).expect(409);
      expect(r.body.erro.codigo).toBe('PEDIDO_NAO_EDITAVEL');
    });

    it('DELETE cancela (não apaga) e registra no histórico', async () => {
      const { body } = await func.post('/pedidos').send(pedido()).expect(201);
      await func.delete(`/pedidos/${body.id}`).expect(204);

      const r = await func.get(`/pedidos/${body.id}`).expect(200);
      expect(r.body.status).toBe('cancelado');
      const h = await func.get(`/pedidos/${body.id}/historico`).expect(200);
      expect(h.body.at(-1).status).toBe('cancelado');

      await func.delete(`/pedidos/${body.id}`).expect(409); // já cancelado
    });
  });

  it('mudança de preço no cardápio não altera pedidos antigos', async () => {
    const { body } = await func.post('/pedidos').send(pedido()).expect(201);
    await admin.patch(`/itens-cardapio/${cardapio.G}`).send({ preco: 25 }).expect(200);

    const antigo = await func.get(`/pedidos/${body.id}`).expect(200);
    expect(antigo.body.total).toBe('46.00');
    expect(antigo.body.itens[0].precoUnitario).toBe('20.00');

    const novo = await func.post('/pedidos').send(pedido()).expect(201);
    expect(novo.body.total).toBe('56.00'); // (25 + 3) x 2
  });

  it('item desativado no cardápio não pode ser pedido', async () => {
    await admin.delete(`/itens-cardapio/${cardapio.Leite}`).expect(204);
    const r = await func
      .post('/pedidos')
      .send(pedido({ itens: [{ tamanhoId: cardapio.P, quantidade: 1, extras: [cardapio.Leite] }] }))
      .expect(422);
    expect(r.body.erro.codigo).toBe('EXTRA_INVALIDO');
  });
});
