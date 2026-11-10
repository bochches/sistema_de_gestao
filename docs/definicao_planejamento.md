# Etapa 1 — Definição e planejamento

**Projeto:** Sistema de gestão Sorver Frios· **Equipe:** Thayná Fortunato, Wendrieley Clara, Carolaine Silva· **Organização parceira:** Sorver Frios (proprietário: Charles)· 
---

**Pré-requisitos**

| Pré-requisito | Situação | Evidência no repositório |
| ------------- | -------- | ------------------------ |
| Organização parceira com aceite por escrito | Não | docs/carta-de-anuencia.md |
| Conversa com a organização registrada em ata | Sim | docs/2026-10-06.md |
| Contrato de equipe com papéis e Definition of Done | Não | docs/contrato-de-equipe.md |

## 1. Problema e demanda

Na Sorver Frios, os funcionários precisam registrar e acompanhar pedidos que chegam pelo balcão, WhatsApp e Instagram, e o proprietário precisa saber quanto há em estoque, mas hoje os pedidos são anotados no celular e o estoque é controlado de cabeça, o que causa pedidos esquecidos ou preparados errado e ingredientes que acabam sem aviso.

**Evidências da conversa com a organização**

| Evidência | Fonte |
| --------- | ----- |
| Pedidos chegam por balcão, WhatsApp e Instagram e são registrados no celular | Conversa com Charles, 06-10-26 |
| Já houve pedidos perdidos, esquecidos ou preparados incorretamente | Conversa com Charles |
| Nos horários de maior movimento é difícil seguir a ordem dos pedidos | Conversa com Charles |
| O estoque é controlado de cabeça; já faltaram ingredientes sem aviso prévio | Conversa com Charles |
| Volume: 10 a 15 pedidos/dia e 20 a 30 clientes/dia | Informado por Charles |
| Equipe da loja: 2 funcionários e 2 entregadores | Informado por Charles |

**Sinais de alerta checados:** a solução veio depois do problema (a conversa com o Charles veio antes da escolha do app); toda a equipe participou ou leu a ata 2026-10-06; internet instável na loja foi identificada e vira requisito (seção 5.5).

## 2. Usuários e cenário

- Charles — proprietário e gerente. Administra pedidos, estoque, vendas e logística. Quer acompanhar as vendas pelo celular mesmo fora da loja e ver o que precisa ser comprado. Tem interesse em usar o sistema em outras unidades se funcionar.
- Rose — funcionário(a) de atendimento. Registra pedidos do balcão, WhatsApp e Instagram durante o movimento e prepara os pedidos. Precisa de uma tela rápida, com poucos toques, usada com a mão ocupada. Usando somente o telefone para anotar os pedidos.
- [PREENCHER: nome] — entregador(a). Precisa saber quais pedidos estão prontos para entrega e para qual endereço. Neste MVP, enxerga apenas a lista de entregas (prioridade Should).

Cenário principal: pedido de entrega em horário de pico

1. Um cliente pede no WhatsApp um açaí G com granola, banana e morango extra, para entrega.
2. O funcionário abre o app, toca em Novo pedido, informa o nome do cliente, escolhe tamanho G, quantidade 1, complementos e adicional, marca Entrega e digita o endereço.
3. O app mostra o total (com o adicional de morango) e o funcionário confirma.
4. O pedido entra no fim da fila, com número sequencial do dia e status Pedido recebido.
5. Quem prepara toca em Em preparação quando começa e em Pronto quando termina.
6. O entregador vê o pedido pronto, leva ao cliente e o funcionário marca Entregue.
7. O estoque dos ingredientes é atualizado e, se algum ficar abaixo do mínimo, o Charles vê um alerta.

**Meta de tempo do passo 2 ao 4:** menos de 45 segundos. **Se a internet cair no passo 3, o pedido é salvo no aparelho e enviado quando a conexão voltar.**

## 3. Escopo e sucesso

| Faremos (MVP, 6 funcionalidades) | Se sobrar tempo | Não faremos |
| -------------------------------- | --------------- | ----------- |
| 1. Login por papel (admin e funcionário) | Lista de entregas para o entregador | Cadastro de novos funcionários (não precisa agora) |
| 2. Cadastro de produtos: tamanhos P/M/G, complementos e adicionais com preço | Ranking de tamanhos e complementos mais vendidos | Integração com iFood/WhatsApp |
| 3. Registro de pedidos com fila por ordem de chegada | Programa de fidelidade (desejado pelo Charles) | Emissão de nota fiscal | 
| 4. Alteração de status do pedido | Pagamento pelo app (não necessário agora) | App para o cliente fazer o pedido |
| 5. Controle de estoque com alerta de nível mínimo | Uso em outras unidades (multi-loja) | Sistema avançado de contabilidade |
| 6. Vendas por dia, semana e mês (visão do Charles, inclusive pelo celular) | Baixa automática de estoque por consumo do pedido |

* A baixa automática é a parte mais arriscada (exige que o Charles informe quanto de cada ingrediente cada pedido consome). Está descrita na seção 4 como história separada e é a primeira candidata a corte.

Teste do escopo

[x] O MVP cabe em até 6 funcionalidades? Sim, são 6.
[ ] A funcionalidade mais difícil cabe em 2 semanas? Só se o offline ficar restrito a criar pedidos (seção 5.5); está planejado para as semanas 13 e 14.
[x] Cortando metade, o sistema ainda resolve o problema central? Sim: login + produtos + pedidos com fila e status já resolvem pedidos esquecidos; estoque e vendas são o segundo bloco.

## 4. Backlog

Pontos de história: 1 (trivial), 3 (pequena), 5 (média), 8 (grande). Total das histórias Must: 51 pontos.

| ID | História | Prioridade | Pts |
| -- | -------- | ---------- | --- |
| H01 | Como funcionário ou admin, quero entrar no sistema com meu usuário, para acessar somente o que meu papel permite. | Must | 3 |
| H02 | Como admin, quero cadastrar tamanhos (P/M/G), complementos e adicionais com preço, para manter o cardápio atualizado. | Must | 5 |
| H03 | Como funcionário, quero registrar um pedido com cliente, tamanho, quantidade, complementos, adicionais e endereço (se entrega), para centralizar os pedidos. | Must | 8 |
| H04 | Como funcionário, quero ver os pedidos do dia em ordem de chegada, para não esquecer nenhum. | Must | 5 |
| H05 | Como funcionário, quero mudar o status do pedido (recebido → em preparação → pronto → entregue), para saber o que falta fazer. | Must | 3 |
| H06 | Como admin, quero cadastrar ingredientes com quantidade atual e mínima e registrar entradas e ajustes, para saber o que tenho. | Must | 5 |
| H07 | Como admin, quero receber alerta quando um ingrediente ficar abaixo do mínimo, para comprar antes de acabar. | Must | 3 |
| H08 | Como admin, quero ver as vendas por dia, semana e mês pelo celular, para acompanhar a loja mesmo fora dela. | Must | 5 |
| H09 | Como funcionário, quero registrar pedidos mesmo sem internet, para não parar o atendimento. | Must | 8 |
| H10 | Como admin, quero que o estoque diminua sozinho quando um pedido é feito, para não depender de contagem manual. | Should | 8 |
| H11 | Como entregador, quero ver os pedidos prontos para entrega com o endereço, para organizar a rota. | Should | 3 |
| H12 | Como admin, quero ver os tamanhos e complementos mais vendidos, para decidir compras. | Could | 3 |
| H13 | Como cliente, quero acumular pontos de fidelidade, para ganhar benefícios. | Won't (agora) | — |
| H14 | Como cliente, quero pagar pelo app, para não usar outro meio. | Won't (agora) | — |

**Ajuste importante:** a baixa automática (H10) ficou Should, de modo que o MVP Must só exige entrada e ajuste manual (H06). Se o Charles confirmar que consegue informar o consumo por tamanho, sobe para Must.

Critérios de aceite (histórias Must)

**H01 — Login**
• Dado um usuário válido, quando informa e-mail e senha corretos, então recebe acesso e cai na tela do seu papel.
• Dado senha errada, então vê mensagem de erro sem revelar qual campo falhou.
• Funcionário não vê telas de estoque, vendas e cadastro de produtos.

**H02 — Cardápio**
• Admin cria, edita e desativa itens; item desativado some do registro de pedidos mas permanece nos pedidos antigos.
• Preço não pode ser negativo; nome é obrigatório e único por tipo.

**H03 — Registrar pedido**
• Pedido só é salvo com nome do cliente, pelo menos um item de tamanho e quantidade maior que zero.
• Se o tipo for entrega, o endereço é obrigatório; se for retirada, é opcional.
• O total é calculado pelo sistema e o preço de cada item fica gravado no pedido (mudança de preço depois não altera pedidos antigos).
• Registrar leva menos de 45 s em 5 testes cronometrados.

**H04 — Fila**
• A lista mostra número do pedido, cliente, status e hora, em ordem de chegada (o mais antigo primeiro).
• Pedidos entregues saem da fila ativa, mas continuam consultáveis.

**H05 — Status**
• Só são aceitas as transições na ordem definida; pular etapa retorna erro claro.
• Cada mudança grava quem alterou e a hora.

**H06 — Estoque**
• Admin cadastra ingrediente com unidade, quantidade atual e mínima.
• Cada entrada ou ajuste gera um registro de movimentação com autor e data.
• Saldo nunca fica negativo por ajuste manual.

**H07 — Alerta**
• Ingrediente com saldo menor ou igual ao mínimo aparece em uma lista de alertas na tela inicial do admin.

**H08 — Vendas**
• Admin vê total vendido e número de pedidos por dia, semana e mês.
• Pedidos cancelados não entram no total.
• A tela funciona no celular.

**H09 — Offline**
• Sem internet, o funcionário registra o pedido e vê um indicador de "pendente de envio".
• Ao reconectar, os pedidos são enviados na ordem em que foram criados, sem duplicar nenhum, mesmo se o envio for repetido.

## 5. Desenho técnico da API

5.1 Modelo de dados

O modelo é descrito como entidades e relações, de forma independente do banco. A decisão do banco está em ADR-001.

| Entidade | Campos principais | Restrições |
| -------- | ----------------- | ---------- |
| usuario | id, nome, email, senha_hash, papel (admin, funcionario, entregador), ativo | email único; senha nunca em texto puro |
| item_cardapio | id, nome, tipo (tamanho, complemento, adicional), preco, ativo | preco ≥ 0; (nome, tipo) único |
| pedido | id (UUID gerado no app), numero_dia, cliente_nome, canal (balcao, whatsapp, instagram), tipo (retirada, entrega), endereco, status, total, criado_por, criado_em, atualizado_em | endereço obrigatório se tipo = entrega; status ∈ {recebido, em_preparacao, pronto, entregue, cancelado}; numero_dia único por data |
| pedido_item | id, pedido_id, tamanho_id, quantidade, preco_unitario | quantidade > 0; preço copiado do cardápio no momento do pedido |
| pedido_item_extra | id, pedido_item_id, item_cardapio_id, preco | complemento ou adicional; preço copiado do cardápio |
| pedido_status_log | id, pedido_id, status, usuario_id, em | só inserção |
| insumo | id, nome, unidade, quantidade_atual, quantidade_minima, ativo | quantidades ≥ 0; nome único |
| movimentacao_estoque | id, insumo_id, tipo (entrada, saida, ajuste), quantidade, pedido_id (opcional), usuario_id, criado_em | quantidade ≠ 0 |
| consumo_item (Should, H10) | item_cardapio_id, insumo_id, quantidade | par único |

**Relações e onDelete**

| Relação | onDelete | Motivo |
| ------- | -------- | ------ |
| pedido.criado_por → usuario | RESTRICT | histórico precisa saber quem registrou; usuário é desativado, não apagado |
| pedido_item.pedido_id → pedido | CASCADE | item não existe sem o pedido | 
| pedido_item.tamanho_id → item_cardapio | RESTRICT | não apagar item que já foi vendido; usar ativo = false |
| pedido_item_extra.pedido_item_id → pedido_item | CASCADE | extra pertence ao item |
| pedido_item_extra.item_cardapio_id → item_cardapio | RESTRICT | mesmo motivo |
| pedido_status_log.pedido_id → pedido | CASCADE | log pertence ao pedido |
| movimentacao_estoque.insumo_id → insumo | RESTRICT | preserva histórico de estoque |
| movimentacao_estoque.pedido_id → pedido | SET NULL | a movimentação continua válida se o pedido sumir |
| consumo_item.* → item_cardapio / insumo | CASCADE | configuração sem valor sem os dois lados |

**Regra geral:** produto, insumo e usuário nunca são apagados de verdade, apenas desativados (ativo = false), porque pedidos e movimentações antigas dependem deles.

5.2 Rascunho do contrato

Base: /api/v1 · formato JSON · autenticação Authorization: Bearer <token>.

| Recurso | Rota | Sucesso | Erros principais |
| ------- | ---- | ------- | ---------------- |
| Auth | POST /auth/login | 200 {token, usuario} | 400 corpo inválido, 401 credenciais |
| Auth | GET /auth/me | 200 usuário atual | 401 |
| Cardápio | GET /itens-cardapio?tipo=&ativo= | 200 lista | 401 |
| Cardápio | POST /itens-cardapio | 201 item | 400, 403, 409 (nome repetido), 422 (preço negativo) | 
| Cardápio | PATCH /itens-cardapio/{id} | 200 item | 403, 404, 422 |
| Cardápio | DELETE /itens-cardapio/{id} | 204 (desativa) | 403, 404 |
| Pedidos | POST /pedidos | 201 pedido criado; 200 se o id já existe com o mesmo conteúdo | 400, 401, 422 (sem item, endereço faltando), 409 (mesmo id com conteúdo diferente) |
| Pedidos | GET /pedidos?data=&status=&tipo= | 200 lista em ordem de chegada | 401, 400 (filtro inválido) |
| Pedidos | GET /pedidos/{id} | 200 pedido com itens e extras | 401, 403, 404 | 
| Pedidos | PATCH /pedidos/{id}/status | 200 pedido | 403, 404, 409 (transição inválida) |
| Insumos | GET /insumos | 200 lista com saldo | 401, 403 |
| Insumos | POST /insumos | 201 insumo | 403, 409, 422 |
| Insumos | PATCH /insumos/{id} | 200 insumo | 403, 404, 422 |
| Insumos | POST /insumos/{id}/movimentacoes | 201 movimentação e novo saldo | 403, 404, 422 (saldo ficaria negativo) |
| Insumos | GET /insumos/alertas | 200 insumos abaixo do mínimo | 403 |
| Relatórios | GET /relatorios/vendas?periodo=dia|semana|mes&data= | 200 {total, quantidade_pedidos, serie} | 400, 403 |
| Relatórios | GET /relatorios/mais-vendidos?inicio=&fim= (Could) | 200 ranking | 400, 403 |

**Formato padrão de erro**
{ "erro": { "codigo": "TRANSICAO_INVALIDA", "mensagem": "Não é possível ir de 'recebido' para 'pronto'.", "detalhes": [] } }

**Códigos usados:** 200, 201, 204, 400 (requisição malformada), 401 (sem login), 403 (papel sem permissão), 404 (não existe), 409 (conflito de estado ou duplicidade), 422 (dado válido em formato, mas regra de negócio violada), 500 (erro do servidor).
**Transições de status permitidas:** recebido → em_preparacao → pronto → entregue; cancelado pode ser aplicado a partir de qualquer status antes de entregue. O estado cancelado é proposta da equipe e precisa ser validado com o Charles.

5.3 Papéis × rotas

| Rota | Admin | Funcionário | Entregador |
| ---- | ----- | ----------- | ---------- |
| POST /auth/login, GET /auth/me | ✅ | ✅ |
| GET /itens-cardapio | ✅ | ✅ | — |
| POST/PATCH/DELETE /itens-cardapio | ✅ | — | — |
| POST /pedidos | ✅ | ✅ | — |
| GET /pedidos, GET /pedidos/{id} | ✅ | ✅ | só tipo=entrega e status=pronto (Should) |
| PATCH /pedidos/{id}/status | ✅ | ✅ | — |
| Rotas de /insumos | ✅ | — | — | 
| Rotas de /relatorios | ✅ | — | — |

5.4 Segurança básica

• Senhas guardadas com hash (bcrypt ou argon2) e token com validade curta.
• O papel vem do token validado no servidor, nunca do corpo da requisição.
• Validação de entrada em todas as rotas e consultas parametrizadas.

5.5 Estratégia para internet instável

O canvas exige funcionamento com instabilidade de internet. A proposta:
• O app Flutter guarda localmente uma fila de operações pendentes (criar pedido e mudar status).
• O id do pedido é um UUID gerado no aparelho, então reenviar a mesma operação não duplica nada (por isso o POST /pedidos devolve 200 quando o id já existe).
• Ao reconectar, a fila é enviada na ordem em que foi criada.
• Limite deliberado: estoque e relatórios exigem internet. O offline cobre apenas o que não pode parar no balcão: registrar pedidos e mudar status.

5.6 ADRs

**ADR-001 — Banco de dados**
• Contexto: o canvas lista Cloud Firestore. O MVP tem relações (pedido → itens → extras), baixa de estoque que precisa ser consistente e relatórios por período (somas e agrupamentos).
• Alternativas: (A) PostgreSQL; (B) Cloud Firestore.
• Comparação: A tem chaves estrangeiras, onDelete, transações e SUM/GROUP BY nativos, que casam com a seção 5.1 e com os relatórios da H08. B tem cache offline nativo, mas só vale quando o app fala direto com o Firestore; com uma API REST no meio esse ganho some, e agregações por período exigem dados duplicados ou funções extras.
• Decisão proposta: A, PostgreSQL, em um provedor com plano gratuito. [PREENCHER: confirmar com a equipe e atualizar a restrição técnica do canvas.]
• Consequências: é preciso migrations versionadas e um provedor de hospedagem; as regras de integridade ficam no próprio banco.

**ADR-002 — Arquitetura app ↔ servidor**
• Contexto: a disciplina exige API com rotas, status, erros e papéis.
• Alternativas: (A) Flutter → API REST em Node.js → banco; (B) Flutter acessando o Firebase diretamente, com regras de segurança.
• Comparação: A deixa as regras de negócio (transição de status, estoque, permissões) em um lugar testável e é o que a rubrica avalia. B entrega mais rápido, mas esconde a regra nas regras do Firebase e não produz um contrato de API.
• Decisão proposta: A, API REST em Node.js, preferencialmente TypeScript.
• Consequências: o app depende da API para tudo, então a estratégia offline (ADR-003) precisa existir.

**ADR-003 — Estratégia offline**
• Contexto: a internet da loja oscila e o balcão não pode parar.
• Alternativas: (A) fila local de operações com UUID gerado no app e envio idempotente; (B) não ter offline e mostrar erro; (C) sincronização completa bidirecional do banco.
• Comparação: B ignora um requisito do parceiro. C é a mais completa e a mais cara; não cabe em 2 semanas. A resolve o dano principal (perder pedido) com custo controlado.
• Decisão proposta: A, limitada a criar pedido e mudar status.
• Consequências: estoque e relatórios ficam indisponíveis sem internet; o app precisa mostrar claramente o que está pendente de envio.

6. Plano de execução

| Semana | Entrega | Responsável |
| ------ | ------- | ----------- |
| 10 | Entrega P1 (este documento + arquivos no repositório) | Thayná |
| 11 | Repositório e ambiente prontos; banco com migrations; login e papéis; esqueleto do app Flutter | Carol - back-end, Thayná - app |
| 12 | Etapa 2: API com login, cardápio e pedidos (criar e listar) rodando, com testes; contrato publicado | Carol - back-end, Wendrieley - testes |
| 13 | App: tela de registrar pedido e fila; mudança de status; início da fila offline | Thayná - app, Carol - back-end |
| 14 | Offline completo (envio idempotente na reconexão) e testes de queda de internet | Thayná - app, Wendrieley - testes |
| 15 | Estoque: insumos, movimentações e alerta de mínimo (API e telas) | Carol - back-end, Thayná - app |
| 16 | Relatórios de vendas e tela do admin no celular | Carol - back-end, Thayná - app |
| 17 | Teste de usabilidade com Charles e funcionários; correções; implantação | Todas | 
| 18 | Etapa 3: piloto na loja, medição das metas, documentação final e apresentação | Todas |

Riscos e plano B

| Risco | Probabilidade / impacto | Plano B |
| ----- | ----------------------- | ------- |
| A sincronização offline é mais difícil que o previsto | Média / alto | Reduzir o offline a somente criar pedido; mudança de status passa a exigir internet. | 
| Equipe com 20 a 25 h/semana no total não termina o escopo | Alta / alto | Cortar na ordem: H12, H10, relatórios além de dia/semana/mês. O núcleo (H01 a H05) tem que estar pronto até a semana 14. |
| O Charles não consegue informar o consumo de ingredientes por pedido | Média / médio | Estoque só com entrada, ajuste manual e alerta de mínimo (H06 e H07); H10 fica de fora. |
| Funcionários não adotam o app no horário de pico | Média / alto | Interface com poucos toques, treino de 15 minutos e piloto primeiro em horário calmo; ajustar a partir do teste da semana 17. |
| Hospedagem gratuita fora do ar ou com limite estourado | Baixa / alto | Migrations versionadas permitem trocar de provedor; backup exportado por semana. | 

7. O que fica depois da entrega

• Quem opera: Charles (admin) e os 2 funcionários da loja.
• Manutenção técnica: a equipe, mediante acordo com a loja. [PREENCHER: definir prazo e quem atende.]
• Custo mensal estimado: [PREENCHER: hospedagem e domínio, se houver.]
• Licença do código: a definir entre a equipe, a instituição e a organização parceira antes da entrega final.
• Uso futuro: o Charles tem interesse em levar o sistema a outras unidades; fidelidade e pagamento no app ficam como evolução.