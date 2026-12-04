# Contrato da API

Base: `/api/v1` · JSON · autenticação `Authorization: Bearer <token>` (obtido em `POST /auth/login`).
A documentação interativa (Swagger) fica em `/docs` com a API rodando.

## Convenções

- Valores em dinheiro são texto com 2 casas (`"46.00"`); quantidades de estoque são texto com 3 casas (`"2.500"`). Isso evita erro de arredondamento no app.
- Datas de pedido e de relatório usam o fuso da loja (`America/Recife`) e o formato `AAAA-MM-DD`.
- Produtos, insumos e pedidos **não são apagados**: `DELETE` desativa (cardápio, insumo) ou cancela (pedido).

### Formato de erro

```json
{ "erro": { "codigo": "TRANSICAO_INVALIDA", "mensagem": "Não é possível ir de 'recebido' para 'pronto'.", "detalhes": [] } }
```

| Status | Quando |
| ------ | ------ |
| 400 | Corpo ou filtro malformado (`REQUISICAO_INVALIDA`, `FILTRO_INVALIDO`). `detalhes` lista os campos com problema. |
| 401 | Sem token, token inválido ou login errado |
| 403 | Papel sem permissão (`SEM_PERMISSAO`) |
| 404 | Recurso não existe |
| 409 | Conflito de estado ou duplicidade |
| 422 | Formato válido, mas regra de negócio violada |

## Papéis × rotas

| Rota | admin | funcionario | entregador |
| ---- | :---: | :---------: | :--------: |
| `/auth/*` | ✅ | ✅ | ✅ |
| `GET /itens-cardapio` | ✅ | ✅ | ✅ |
| `POST/PATCH/DELETE /itens-cardapio` | ✅ | — | — |
| `/pedidos/*` | ✅ | ✅ | — |
| `/insumos/*` | ✅ | — | — |
| `/relatorios/*` | ✅ | — | — |

---

## Pedidos

### `POST /pedidos` — registrar

```json
{
  "id": "7b1c...-uuid-gerado-no-app",
  "clienteNome": "Maria",
  "canal": "whatsapp",
  "tipo": "entrega",
  "endereco": "Rua A, 10",
  "itens": [
    { "tamanhoId": "<id do G>", "quantidade": 1, "extras": ["<id granola>", "<id morango>"] }
  ]
}
```

- `canal`: `balcao` | `whatsapp` | `instagram` · `tipo`: `retirada` | `entrega`
- O total é calculado pelo servidor. Os preços do cardápio são **copiados** para o pedido: mudar o preço depois não altera pedidos antigos.
- O pedido recebe `numeroDia` (posição na fila do dia). Pedidos simultâneos recebem números diferentes e em sequência.
- **201** criado · **200** o mesmo `id` já existia com o mesmo conteúdo (reenvio do modo offline, nada é duplicado)

| Erro | Código |
| ---- | ------ |
| 409 | `ID_COM_CONTEUDO_DIFERENTE` — o `id` já existe com outro conteúdo |
| 422 | `SEM_ITENS`, `QUANTIDADE_INVALIDA`, `ENDERECO_OBRIGATORIO`, `CLIENTE_OBRIGATORIO`, `TAMANHO_INVALIDO`, `EXTRA_INVALIDO` (inexistente, inativo ou de tipo errado) |

### `GET /pedidos?data=&status=&tipo=&ativos=` — fila

Lista em ordem de chegada (o mais antigo primeiro), com itens e extras.

- `data`: `AAAA-MM-DD` · `status`: `recebido` | `em_preparacao` | `pronto` | `entregue` | `cancelado` · `tipo`: `retirada` | `entrega`
- `ativos=true`: só a fila ativa (sem `entregue` e `cancelado`). Se `status` vier junto, `status` vale.
- **400** `FILTRO_INVALIDO`

### `GET /pedidos/{id}`

Pedido com itens e extras. **404** `PEDIDO_NAO_ENCONTRADO`.

### `PATCH /pedidos/{id}` — editar

Só enquanto o status é `recebido`. Todos os campos são opcionais; `itens`, se enviado, **substitui** todos os itens e o total é recalculado com os preços atuais. O `numeroDia` não muda.

```json
{ "clienteNome": "Maria Souza", "tipo": "entrega", "endereco": "Rua B, 20",
  "itens": [{ "tamanhoId": "<id do M>", "quantidade": 1, "extras": ["<id banana>"] }] }
```

**409** `PEDIDO_NAO_EDITAVEL` · **422** mesmas regras do `POST` · **404**

### `PATCH /pedidos/{id}/status` — mudar status

```json
{ "status": "em_preparacao" }
```

Transições permitidas: `recebido → em_preparacao → pronto → entregue`; `cancelado` a partir de qualquer status antes de `entregue`. Cada mudança grava quem alterou e a hora.
**409** `TRANSICAO_INVALIDA` · **404**

### `DELETE /pedidos/{id}` — cancelar

Equivale a mudar o status para `cancelado`. O pedido continua consultável e sai das vendas. **204** · **409** se já estiver entregue ou cancelado.

### `GET /pedidos/{id}/historico`

```json
[
  { "id": "...", "status": "recebido", "em": "2026-12-02T13:00:00.000Z", "usuario": { "id": "...", "nome": "Rose" } },
  { "id": "...", "status": "em_preparacao", "em": "2026-12-02T13:02:10.000Z", "usuario": { "id": "...", "nome": "Rose" } }
]
```

Do mais antigo para o mais recente. **404**

---

## Estoque (somente admin)

### `GET /insumos?ativo=`

Lista em ordem alfabética. Cada insumo traz `emAlerta` (saldo menor ou igual ao mínimo).

### `GET /insumos/{id}`

### `POST /insumos`

```json
{ "nome": "Granola", "unidade": "kg", "quantidadeAtual": 5, "quantidadeMinima": 2 }
```

- `unidade`: `kg` | `g` | `L` | `ml` | `un` · quantidades com até 3 casas, nunca negativas.
- `quantidadeAtual` é opcional; se maior que zero, vira uma movimentação de entrada (fica no histórico com autor e data).
- **201** · **409** `INSUMO_DUPLICADO` (nome repetido, sem diferenciar maiúsculas) · **400**

### `PATCH /insumos/{id}`

Altera `nome`, `unidade`, `quantidadeMinima` ou `ativo`. **O saldo não é editável aqui**: ele só muda por movimentação, para manter o histórico fiel.
**404** `INSUMO_NAO_ENCONTRADO` · **409** `INSUMO_DUPLICADO`

### `DELETE /insumos/{id}`

Desativa (sai dos alertas e não aceita movimentação). **204**

### `POST /insumos/{id}/movimentacoes`

```json
{ "tipo": "saida", "quantidade": 1.5, "pedidoId": "<opcional>" }
```

| tipo | quantidade | efeito no saldo |
| ---- | ---------- | --------------- |
| `entrada` | positiva | soma |
| `saida` | positiva | subtrai |
| `ajuste` | positiva ou negativa (diferença da contagem) | soma o valor com sinal |

Resposta **201**:

```json
{
  "movimentacao": { "id": "...", "tipo": "saida", "quantidade": "-1.500", "pedidoId": null, "criadoEm": "..." },
  "insumo": { "id": "...", "nome": "Granola", "quantidadeAtual": "3.500", "quantidadeMinima": "2.000", "emAlerta": false, "...": "..." }
}
```

A quantidade é gravada com sinal (negativa = saiu do estoque), então a soma das movimentações é igual ao saldo.

| Erro | Código |
| ---- | ------ |
| 400 | quantidade zero ou com mais de 3 casas, tipo inválido |
| 404 | `INSUMO_NAO_ENCONTRADO` |
| 422 | `SALDO_NEGATIVO`, `QUANTIDADE_INVALIDA` (entrada/saída negativa), `INSUMO_INATIVO`, `PEDIDO_INVALIDO` |

### `GET /insumos/{id}/movimentacoes`

Histórico do mais recente para o mais antigo, com `usuario { id, nome }` e `pedidoId`.

### `GET /insumos/alertas`

Insumos ativos com saldo menor ou igual ao mínimo, do mais crítico para o menos crítico, com `faltaParaMinimo`.

---

## Relatórios (somente admin)

### `GET /relatorios/vendas?periodo=dia|semana|mes&data=AAAA-MM-DD`

Padrão: `periodo=dia`, `data=hoje`. A semana vai de segunda a domingo. Pedidos **cancelados não entram**; todos os outros status contam.

```json
{
  "periodo": "semana",
  "inicio": "2026-11-30",
  "fim": "2026-12-06",
  "total": "45.50",
  "quantidadePedidos": 3,
  "ticketMedio": "15.17",
  "serie": [
    { "data": "2026-11-30", "total": "0.00", "quantidadePedidos": 0 },
    { "data": "2026-12-01", "total": "35.50", "quantidadePedidos": 2 }
  ],
  "porCanal": [
    { "canal": "whatsapp", "total": "35.50", "quantidadePedidos": 2 }
  ]
}
```

`serie` traz todos os dias do período, inclusive os sem venda (pronto para gráfico). **400** `FILTRO_INVALIDO`

### `GET /relatorios/mais-vendidos?inicio=&fim=`

Ranking de tamanhos e de complementos/adicionais no intervalo (padrão: hoje; máximo 366 dias). Cada extra conta uma vez por unidade do item.

```json
{
  "inicio": "2026-12-01", "fim": "2026-12-31",
  "tamanhos": [{ "id": "...", "nome": "G", "tipo": "tamanho", "quantidade": 12, "receita": "240.00" }],
  "extras":   [{ "id": "...", "nome": "Morango", "tipo": "adicional", "quantidade": 7, "receita": "21.00" }]
}
```
