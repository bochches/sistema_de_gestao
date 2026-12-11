# API Sorver Frios

API REST do sistema de gestão da Sorver Frios: pedidos, cardápio, estoque e relatórios de vendas.

- **Stack:** NestJS 12, TypeORM 1, PostgreSQL 16, sessão com cookie (express-session)
- **Base das rotas:** `/api/v1`
- **Documentação interativa (Swagger):** `http://localhost:3000/docs`
- **Contrato completo:** [docs/api.md](../docs/api.md)
- **Estratégia de testes:** [docs/testes.md](../docs/testes.md)

## Como rodar localmente

Pré-requisitos: Node.js 22.12+ (ou 24) e Docker.

```bash
cd backend
cp .env.example .env          # ajuste SESSION_SECRET
docker compose up -d db       # Postgres na porta 5432
npm install
npm run migration:run         # cria as tabelas
npm run seed                  # usuários e cardápio de exemplo
npm run start:dev             # http://localhost:3000/api/v1
```

Usuários do seed (senha `123456`):

| E-mail | Papel |
| ------ | ----- |
| admin@sorver.com | admin |
| funcionario@sorver.com | funcionario |

## Autenticação

Autenticação por sessão com cookie (`express-session`). As sessões ficam na tabela
`sessions` do PostgreSQL. Faça login em `POST /auth/login`; o navegador guarda o
cookie `connect.sid` (httpOnly) e o envia nas chamadas seguintes. `POST /auth/logout`
encerra a sessão. No Swagger, basta fazer o login e testar as rotas.

## Variáveis de ambiente

| Variável | Exemplo | Para quê |
| -------- | ------- | -------- |
| `PORT` | `3000` | Porta HTTP |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`, `DB_NAME` | `localhost`, `5432`, ... | Conexão com o Postgres |
| `DB_SSL` | `false` | `true` em bancos hospedados que exigem SSL (Render, Neon, Supabase) |
| `SESSION_SECRET` | texto longo aleatório | Assina o cookie de sessão |
| `FRONTEND_URL` | `http://localhost:5173` | Origem do front liberada no CORS (com cookies) |
| `TEST_DB_*` | ver `.env.example` | Banco dos testes de integração (opcional) |

## Scripts

| Comando | O que faz |
| ------- | --------- |
| `npm run start:dev` | API em modo desenvolvimento (recarrega ao salvar) |
| `npm run build` | Compila para `dist/` |
| `npm run start:prod` | Roda o código compilado |
| `npm run lint` | Verifica o código (oxlint) |
| `npm test` | Testes unitários |
| `npm run test:cov` | Testes unitários com cobertura |
| `npm run test:e2e` | Testes de integração (precisa do banco de teste, ver abaixo) |
| `npm run migration:generate -- src/database/migrations/Nome` | Gera migration a partir das entidades |
| `npm run migration:run` / `migration:revert` | Aplica / desfaz migrations (código TypeScript) |
| `npm run migration:run:prod` | Aplica migrations a partir do código compilado (deploy) |
| `npm run seed` / `seed:prod` | Cria usuários e cardápio de exemplo |

## Testes

```bash
npm test                                      # unitários, não precisam de banco

docker compose --profile test up -d db_test   # Postgres descartável na porta 5433
npm run test:e2e                              # integração: API real + banco real
```

Os testes de integração **apagam o banco** a cada execução. Por segurança eles só rodam em um banco cujo nome termina com `_test` (padrão: `sorver_test` na porta 5433). Detalhes em [docs/testes.md](../docs/testes.md).

O GitHub Actions ([.github/workflows/backend.yml](../.github/workflows/backend.yml)) roda lint, build, testes unitários e de integração em todo push para `main`/`develop` e em todo pull request.

## Deploy

A API tem um `Dockerfile` pronto. O container aplica as migrations pendentes e depois sobe a API, então cada deploy já atualiza o banco.

**Testar a imagem localmente:**

```bash
docker compose --profile api up -d --build   # API em http://localhost:3000 usando o serviço db
docker compose exec api npm run seed:prod    # só na primeira vez
```

**Em um provedor (ex.: Render, Railway, Fly.io):**

1. Crie um banco Postgres no provedor e anote host, porta, usuário, senha e nome.
2. Crie um serviço web apontando para este repositório, com diretório raiz `backend` e tipo Docker (o provedor usa o `Dockerfile`).
3. Configure as variáveis de ambiente da tabela acima (`DB_SSL=true` se o banco exigir SSL; `SESSION_SECRET` forte e diferente do de desenvolvimento; `FRONTEND_URL` com o endereço real do front).
4. Depois do primeiro deploy, rode `npm run seed:prod` uma vez pelo shell do provedor e **troque as senhas** dos usuários de exemplo.
5. Confira `GET /api/v1/health`.

Em produção (`NODE_ENV=production`) o cookie de sessão é marcado como `secure`, então a API precisa ser servida por HTTPS (Render, Railway e Fly.io já fazem isso). Se a API ficar atrás de um proxy, pode ser necessário `app.set('trust proxy', 1)` no `main.ts`.

Sem Docker, o mesmo fluxo é: `npm ci && npm run build`, depois `npm run migration:run:prod && npm run start:prod`.

## Estrutura

```
src/
  auth/            login/logout por sessão, guard de sessão e guard de papéis
  usuarios/        entidade e busca de usuários
  itens-cardapio/  tamanhos, complementos e adicionais
  pedidos/         CRUD de pedidos, itens/extras, status e histórico
  insumos/         ingredientes, movimentações de estoque e alertas
  relatorios/      vendas por dia/semana/mês e mais vendidos
  common/          filtro de erros e utilitários de data
  database/        data source, migrations e seed
test/              testes de integração (*.e2e-spec.ts)
```