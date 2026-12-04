import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configurarApp } from '../src/configurar-app';
import dataSource from '../src/database/data-source';
import { ItemCardapio, TipoItem } from '../src/itens-cardapio/item-cardapio.entity';
import { Papel, Usuario } from '../src/usuarios/usuario.entity';

export const SENHA = '123456';
export const USUARIOS = {
  admin: { nome: 'Charles', email: 'admin@teste.com', papel: Papel.ADMIN },
  funcionario: { nome: 'Rose', email: 'funcionario@teste.com', papel: Papel.FUNCIONARIO },
  entregador: { nome: 'Davi', email: 'entregador@teste.com', papel: Papel.ENTREGADOR },
};

const CARDAPIO = [
  { nome: 'P', tipo: TipoItem.TAMANHO, preco: '10.00' },
  { nome: 'M', tipo: TipoItem.TAMANHO, preco: '15.00' },
  { nome: 'G', tipo: TipoItem.TAMANHO, preco: '20.00' },
  { nome: 'Granola', tipo: TipoItem.COMPLEMENTO, preco: '0.00' },
  { nome: 'Banana', tipo: TipoItem.COMPLEMENTO, preco: '0.00' },
  { nome: 'Leite', tipo: TipoItem.COMPLEMENTO, preco: '0.00' },
  { nome: 'Morango', tipo: TipoItem.ADICIONAL, preco: '3.00' },
  { nome: 'Creme', tipo: TipoItem.ADICIONAL, preco: '3.00' },
];

/**
 * Zera o banco de teste, roda as migrations (as mesmas da produção) e cria
 * usuários e cardápio. Devolve os ids do cardápio pelo nome.
 */
export async function prepararBanco(): Promise<Record<string, string>> {
  if (!dataSource.isInitialized) await dataSource.initialize();
  await dataSource.dropDatabase();
  await dataSource.runMigrations();

  const hash = await bcrypt.hash(SENHA, 4);
  const usuarios = dataSource.getRepository(Usuario);
  for (const u of Object.values(USUARIOS)) {
    await usuarios.save(usuarios.create({ ...u, senhaHash: hash }));
  }
  const itens = await dataSource.getRepository(ItemCardapio).save(CARDAPIO);
  await dataSource.destroy();
  return Object.fromEntries(itens.map((i) => [i.nome, i.id]));
}

export async function criarApp(): Promise<INestApplication> {
  const modulo = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = configurarApp(modulo.createNestApplication());
  await app.init();
  return app;
}

export async function login(app: INestApplication, papel: keyof typeof USUARIOS) {
  const r = await request(app.getHttpServer())
    .post('/api/v1/auth/login')
    .send({ email: USUARIOS[papel].email, senha: SENHA })
    .expect(200);
  return r.body.token as string;
}

/** Atalho para chamadas autenticadas: api(app, token).get('/pedidos') */
export function api(app: INestApplication, token?: string) {
  const srv = request(app.getHttpServer());
  const auth = (t: request.Test) => (token ? t.set('Authorization', `Bearer ${token}`) : t);
  return {
    get: (url: string) => auth(srv.get(`/api/v1${url}`)),
    post: (url: string) => auth(srv.post(`/api/v1${url}`)),
    patch: (url: string) => auth(srv.patch(`/api/v1${url}`)),
    delete: (url: string) => auth(srv.delete(`/api/v1${url}`)),
  };
}

export const novoId = () => randomUUID();
