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

  it('login válido devolve token e usuário sem a senha', async () => {
    const r = await api(app)
      .post('/auth/login')
      .send({ email: USUARIOS.admin.email, senha: SENHA })
      .expect(200);
    expect(r.body.token).toEqual(expect.any(String));
    expect(r.body.usuario).toMatchObject({ email: USUARIOS.admin.email, papel: 'admin' });
    expect(r.body.usuario.senhaHash).toBeUndefined();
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

  it.each(['/pedidos', '/insumos', '/relatorios/vendas'])('%s sem token gera 401', async (rota) => {
    await api(app).get(rota).expect(401);
  });

  it('token inválido gera 401', async () => {
    await api(app, 'token.falso.123').get('/pedidos').expect(401);
  });

  it('GET /auth/me devolve o usuário do token', async () => {
    const token = await login(app, 'funcionario');
    const r = await api(app, token).get('/auth/me').expect(200);
    expect(r.body).toMatchObject({ email: USUARIOS.funcionario.email, papel: 'funcionario' });
  });
});
