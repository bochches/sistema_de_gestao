import { INestApplication } from '@nestjs/common';
import { hoje } from '../src/common/datas';
import { datasEntre, intervaloDoPeriodo, Periodo } from '../src/relatorios/periodo';
import { api, criarApp, login, novoId, prepararBanco } from './utils';

describe('Relatórios de vendas (integração)', () => {
  let app: INestApplication;
  let admin: ReturnType<typeof api>;
  let func: ReturnType<typeof api>;

  beforeAll(async () => {
    const cardapio = await prepararBanco();
    app = await criarApp();
    admin = api(app, await login(app, 'admin'));
    func = api(app, await login(app, 'funcionario'));

    const criar = (canal: string, itens: unknown[]) =>
      func
        .post('/pedidos')
        .send({ id: novoId(), clienteNome: 'Cliente', canal, tipo: 'retirada', itens })
        .expect(201);

    // 10,00 no balcão
    await criar('balcao', [{ tamanhoId: cardapio.P, quantidade: 1 }]);
    // 23,00 no WhatsApp (G + morango), entregue
    const entregue = await criar('whatsapp', [
      { tamanhoId: cardapio.G, quantidade: 1, extras: [cardapio.Morango, cardapio.Granola] },
    ]);
    for (const s of ['em_preparacao', 'pronto', 'entregue']) {
      await func.patch(`/pedidos/${entregue.body.id}/status`).send({ status: s }).expect(200);
    }
    // 15,00 cancelado: não pode entrar nas vendas
    const cancelado = await criar('instagram', [{ tamanhoId: cardapio.M, quantidade: 1 }]);
    await func.delete(`/pedidos/${cancelado.body.id}`).expect(204);
  });
  afterAll(() => app.close());

  it('vendas do dia somam tudo menos os cancelados', async () => {
    const r = await admin.get('/relatorios/vendas?periodo=dia').expect(200);
    expect(r.body).toMatchObject({
      periodo: 'dia',
      inicio: hoje(),
      fim: hoje(),
      total: '33.00',
      quantidadePedidos: 2,
      ticketMedio: '16.50',
    });
    expect(r.body.serie).toEqual([{ data: hoje(), total: '33.00', quantidadePedidos: 2 }]);
    expect(r.body.porCanal).toEqual([
      { canal: 'balcao', total: '10.00', quantidadePedidos: 1 },
      { canal: 'whatsapp', total: '23.00', quantidadePedidos: 1 },
    ]);
  });

  it.each([Periodo.SEMANA, Periodo.MES])('vendas por %s trazem a série completa', async (periodo) => {
    const r = await admin.get(`/relatorios/vendas?periodo=${periodo}&data=${hoje()}`).expect(200);
    const { inicio, fim } = intervaloDoPeriodo(periodo, hoje());
    expect(r.body).toMatchObject({ inicio, fim, total: '33.00', quantidadePedidos: 2 });
    expect(r.body.serie.map((d: any) => d.data)).toEqual(datasEntre(inicio, fim));
    expect(r.body.serie.find((d: any) => d.data === hoje()).total).toBe('33.00');
  });

  it('período sem vendas devolve zero', async () => {
    const r = await admin.get('/relatorios/vendas?periodo=mes&data=2020-01-15').expect(200);
    expect(r.body).toMatchObject({ total: '0.00', quantidadePedidos: 0, porCanal: [] });
    expect(r.body.serie).toHaveLength(31);
  });

  it('mais vendidos não contam cancelados', async () => {
    const r = await admin.get(`/relatorios/mais-vendidos?inicio=${hoje()}`).expect(200);
    expect(r.body.tamanhos.map((t: any) => [t.nome, t.quantidade])).toEqual([
      ['G', 1],
      ['P', 1],
    ]);
    expect(r.body.extras).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ nome: 'Morango', quantidade: 1, receita: '3.00' }),
        expect.objectContaining({ nome: 'Granola', quantidade: 1, receita: '0.00' }),
      ]),
    );
  });

  it.each([
    '/relatorios/vendas?periodo=ano',
    '/relatorios/vendas?data=31-12-2026',
    '/relatorios/mais-vendidos?inicio=2026-12-10&fim=2026-12-01',
  ])('filtro inválido gera 400: %s', async (url) => {
    const r = await admin.get(url).expect(400);
    expect(r.body.erro.codigo).toBe('FILTRO_INVALIDO');
  });

  it('funcionário não vê relatórios (403)', async () => {
    await func.get('/relatorios/vendas').expect(403);
    await func.get('/relatorios/mais-vendidos').expect(403);
  });
});
