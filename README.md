# Sorver Frios: Sistema de Gestão

Sistema de gestão para a **Sorver Frios**, uma loja de açaí que recebe pedidos pelo balcão, WhatsApp e Instagram. Ele organiza a fila de pedidos, acompanha o status de cada um, controla o estoque de ingredientes e mostra as vendas para o dono da loja.

## O problema

- Os pedidos eram anotados no celular, e em horário de pico alguns eram esquecidos ou preparados errado.
- O estoque era controlado de cabeça, e já faltou ingrediente sem aviso.
- A internet da loja oscila, então o balcão não pode parar quando a conexão cai.

## O que o sistema faz

| Para quem | Funcionalidade |
| --------- | -------------- |
| Funcionário e admin | Registrar pedidos (cliente, tamanho, complementos, adicionais, endereço se for entrega) |
| Funcionário e admin | Fila de pedidos em ordem de chegada, com número sequencial do dia |
| Funcionário e admin | Mudar o status: recebido → em preparação → pronto → entregue (ou cancelar) |
| Funcionário e admin | Editar um pedido ainda "recebido", cancelar e ver o histórico de status (quem mudou e quando) |
| Funcionário e admin | Registrar pedidos **sem internet**: o pedido fica guardado no aparelho e é enviado quando a conexão volta, sem duplicar |
| Admin | Cadastrar o cardápio (tamanhos P/M/G, complementos e adicionais com preço) |
| Admin | Controlar o estoque: cadastro de insumos, entradas, saídas e ajustes, com autor e data |
| Admin | Receber alerta quando um insumo chega ao nível mínimo |
| Admin | Ver vendas por dia, semana e mês e os itens mais vendidos |

### Papéis e permissões

| Rota | admin | funcionário | entregador |
| ---- | :---: | :---------: | :--------: |
| Login | ✅ | ✅ | ✅ |
| Ver o cardápio | ✅ | ✅ | ✅ |
| Alterar o cardápio | ✅ | — | — |
| Pedidos | ✅ | ✅ | — |
| Estoque (`/insumos`) | ✅ | — | — |
| Relatórios (`/relatorios`) | ✅ | — | — |

## Tecnologias

| Parte | Tecnologias |
| ----- | ----------- |
| API (`backend/`) | NestJS, TypeScript, TypeORM, PostgreSQL 16, JWT, Swagger |
| Web (`frontend/`) | React, TypeScript, Vite, React Router, Axios |
| Testes | Jest e supertest (unitários e de integração com Postgres real) |
| Entrega | Docker (multi-stage), GitHub Actions |

## Arquitetura

```
 Frontend (React)  ──HTTP/JSON──▶  API REST (NestJS)  ──SQL──▶  PostgreSQL
 pedidos pendentes                 controllers → services       transações, locks,
 guardados no aparelho             guard de papéis (JWT)        CHECK e migrations
 quando está offline
```

Decisões principais (detalhes em [docs/definicao_planejamento.md](docs/definicao_planejamento.md)):

- **PostgreSQL**: o sistema precisa de relações, transações e somas por período.
- **API REST própria**: as regras de negócio (status, estoque, permissões) ficam em um lugar testável.
- **Offline limitado**: só criar pedido e mudar status funcionam sem internet. O app gera o `id` (UUID) do pedido, e reenviar o mesmo pedido não duplica nada. Estoque e relatórios exigem internet.
- **Nada é apagado**: cardápio e insumos são desativados e pedidos são cancelados, porque o histórico depende deles.
- **Dinheiro e estoque sem erro de arredondamento**: as contas são feitas em centavos e milésimos, e a API devolve os valores como texto (`"35.00"`, `"2.500"`).

## Como rodar

Pré-requisitos: Node.js 22.12+ (ou 24) e Docker.

### 1. API

```bash
cd backend
cp .env.example .env          # defina JWT_SECRET
docker compose up -d db       # PostgreSQL na porta 5432
npm install
npm run migration:run         # cria as tabelas
npm run seed                  # usuários e cardápio de exemplo
npm run start:dev             # http://localhost:3000/api/v1
```

Swagger (documentação interativa): http://localhost:3000/docs

Usuários do seed (senha `123456`): `admin@sorver.com` (admin) e `funcionario@sorver.com` (funcionário). Troque essas senhas fora do ambiente de desenvolvimento.

### 2. Web

```bash
cd frontend
npm install
cp .env.example .env          # VITE_API_URL=http://localhost:3000/api/v1
npm run dev
