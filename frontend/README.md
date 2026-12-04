# Front-end Web — Sorver Frios

Aplicação web do sistema de gestão da Sorver Frios.

**Stack:** React + TypeScript + Vite, React Router (navegação), Axios (API) e lucide-react (ícones).

## Como rodar

```bash
cd frontend
npm install
cp .env.example .env   # ajuste VITE_API_URL se a API estiver em outro endereço
npm run dev            # abre em http://localhost:5173
```

Outros comandos:

- `npm run build`: verifica os tipos e gera a versão de produção em `dist/`
- `npm run lint`: procura problemas no código (oxlint)

## Organização das pastas

```
src/
├── components/   componentes reutilizáveis (Button, Card, PageHeader)
├── config/       configurações da interface (itens do menu)
├── layouts/      estrutura das telas internas (menu lateral + cabeçalho)
├── pages/        uma página por rota
├── routes/       mapa de rotas
├── services/     comunicação com a API (api.ts)
└── styles/       estilos globais e cores da marca
```

## Situação

As telas de Login, Painel, Novo pedido e Fila ainda são provisórias. Cada uma será desenvolvida em uma etapa própria.
