# Testes da API

Dois níveis de teste, ambos com Jest:

| Nível | Onde | Banco | Comando |
| ----- | ---- | ----- | ------- |
| Unitário | `backend/src/**/*.spec.ts` (ao lado do código) | não usa (repositórios simulados) | `npm test` |
| Integração | `backend/test/*.e2e-spec.ts` | Postgres real, com as migrations de produção | `npm run test:e2e` |

## Testes unitários

Testam as regras de negócio isoladas, rápidos (poucos segundos) e sem infraestrutura.

| Arquivo | O que cobre |
| ------- | ----------- |
| `pedidos/pedidos.service.spec.ts` | cálculo do total em centavos, cópia dos preços, extras repetidos, validações (sem itens, quantidade, endereço, cliente), tamanho/extra inválido, reenvio idempotente, nova tentativa em conflito de número, **todas as 25 combinações de transição de status**, edição só em `recebido`, histórico, filtro de fila ativa |
| `pedidos/pedidos.controller.spec.ts` | validação dos filtros da fila, `DELETE` = cancelar |
| `insumos/insumos.service.spec.ts` | conta em milésimos, regra de alerta (≤ mínimo), entrada/saída/ajuste, saldo negativo, insumo inativo, pedido inexistente, lock da linha, cadastro com saldo inicial, nome duplicado (inclusive corrida no banco), ordenação dos alertas |
| `relatorios/periodo.spec.ts` | intervalo de dia, semana (segunda a domingo, virada de ano) e mês (fevereiro, ano bissexto) |
| `relatorios/relatorios.service.spec.ts` | soma do período, dias sem venda, ticket médio sem divisão por zero, exclusão de cancelados |
| `relatorios/relatorios.controller.spec.ts` | validação de período, datas e intervalo máximo |
| `common/datas.spec.ts` | validação de datas (31 de fevereiro, formato errado) |
| `common/filtro-erros.spec.ts` | formato padrão de erro, erro 500 sem vazar detalhes internos |
| `auth/papeis.spec.ts` | bloqueio por papel |

## Testes de integração

Sobem a aplicação inteira (mesmos pipes, filtro de erros e prefixo do `main.ts`, via `configurarApp`) e fazem requisições HTTP reais com supertest contra um Postgres real. Antes de cada arquivo o banco é apagado, as migrations são aplicadas e são criados usuários (admin, funcionário, entregador) e o cardápio.

| Arquivo | O que cobre |
| ------- | ----------- |
| `app.e2e-spec.ts` | health, login (sucesso, senha errada), rotas protegidas sem token ou com token inválido, `/auth/me` |
| `pedidos.e2e-spec.ts` | criar com itens e complementos, reenvio 200 / conflito 409, erros 400 e 422, **10 pedidos simultâneos com números distintos e em sequência**, fila em ordem de chegada, fluxo completo de status com histórico (autor e hora), fila ativa, edição, cancelamento, preço antigo preservado, item desativado, permissões |
| `insumos.e2e-spec.ts` | cadastro, duplicidade, validações, saldo não editável por `PATCH`, entrada/saída/ajuste, saldo negativo recusado sem alterar nada, alertas, movimentação ligada a pedido, **soma das movimentações = saldo**, **10 saídas simultâneas nunca deixam o saldo negativo**, desativação, permissões |
| `relatorios.e2e-spec.ts` | vendas por dia/semana/mês com cancelado fora, série completa, período vazio, mais vendidos, filtros inválidos, permissões |

### Como rodar

```bash
cd backend
docker compose --profile test up -d db_test   # Postgres descartável na porta 5433
npm run test:e2e
```

Os testes usam as variáveis `TEST_DB_*` (padrão: `localhost:5433`, banco `sorver_test`), nunca as `DB_*` do `.env`. Como eles apagam o banco, **recusam rodar se o nome do banco não terminar com `_test`**.

## Integração contínua

O workflow [`.github/workflows/backend.yml`](../.github/workflows/backend.yml) roda em todo push para `main`/`develop` e em todo pull request que mexa no backend: `lint` → `build` → testes unitários com cobertura → testes de integração (com um Postgres de serviço).

## Ao criar algo novo

- Regra de negócio nova: teste unitário no `*.spec.ts` do serviço.
- Rota nova: pelo menos um caso de sucesso, um de erro e um de permissão no `*.e2e-spec.ts` do módulo.
- Mudou entidade: gere a migration (`npm run migration:generate -- src/database/migrations/Nome`); os testes de integração usam as migrations, então uma migration esquecida aparece como falha.
