import { INestApplication } from '@nestjs/common';
import { api, criarApp, login, prepararBanco, SENHA, USUARIOS } from './utils';

describe('API: saúde, login e proteção das rotas (integração)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    await prepararBanco();
    app = await criarApp();
  });
  afterAll(() => app.close());

  it('GET /health responde ok', async () => {
    const r = await api(app).get('/health').expect(200);
    expect(r.body.status).toBe('ok');
  });

  it('login válido devolve o usuário sem a senha e grava o cookie de sessão', async () => {
    const r = await api(app)
      .post('/auth/login')
      .send({ email: USUARIOS.admin.email, senha: SENHA })
      .expect(200);
    expect(r.body).toMatchObject({ email: USUARIOS.admin.email, papel: 'admin' });
    expect(r.body.token).toBeUndefined();
    expect(r.body.senhaHash).toBeUndefined();
    expect(r.headers['set-cookie']).toEqual(
      expect.arrayContaining([expect.stringContaining('connect.sid')]),
    );
  });

  it('senha errada gera 401 no formato padrão de erro', async () => {
    const r = await api(app)
      .post('/auth/login')
      .send({ email: USUARIOS.admin.email, senha: 'errada' })
      .expect(401);
    expect(r.body).toEqual({
      erro: { codigo: 'CREDENCIAIS_INVALIDAS', mensagem: expect.any(String), detalhes: [] },
    });
  });

  it.each(['/pedidos', '/insumos', '/relatorios/vendas'])('%s sem login gera 401', async (rota) => {
    await api(app).get(rota).expect(401);
  });

  it('cookie de sessão inválido gera 401', async () => {
    await api(app, 'connect.sid=s%3Afalso.123').get('/pedidos').expect(401);
  });

  it('GET /auth/me devolve o usuário da sessão', async () => {
    const cookie = await login(app, 'funcionario');
    const r = await api(app, cookie).get('/auth/me').expect(200);
    expect(r.body).toMatchObject({ email: USUARIOS.funcionario.email, papel: 'funcionario' });
  });

  it('logout encerra a sessão', async () => {
    const cookie = await login(app, 'funcionario');
    await api(app, cookie).post('/auth/logout').expect(204);
    await api(app, cookie).get('/auth/me').expect(401);
  });
});