# LuzIA — Frontend

Telas da plataforma LuzIA (CRM + agentes de IA). Este projeto **não acessa banco de dados**:
todos os dados vêm da API REST v1 do repositório **BACKEND-LUZA** (`/api/v1/...`).

## Como funciona

```
Navegador ──(cookie HttpOnly)──▶ Frontend (Next.js, este repo) ──(Authorization: Bearer)──▶ BACKEND-LUZA /api/v1
```

- O login é validado pelo backend (limite de tentativas, auditoria, mensagem genérica). O token de
  sessão fica só num cookie HttpOnly deste frontend; o navegador nunca fala com o backend.
- Páginas (Server Components) leem com `apiGet()` / `apiGetOrNull()`; Server Actions gravam com `apiMutation()`
  (`src/core/api/`). As respostas seguem `{ ok, data }` / `{ ok, error }`.
- Permissões são verificadas no backend em toda chamada. No frontend elas só decidem o que mostrar.
- Os enums do banco ficam em `src/core/domain/enums.ts`, copiados do backend (contrato de tipos).

## Status da migração

| Etapa | Telas | Situação |
|---|---|---|
| 1 | Login, sessão, menu, busca (Ctrl+K), notificações, preferências, Início | Pronta |
| 2 | CRM: Leads, clientes (contatos e endereços), Pipeline, oportunidades, atividades, anotações, histórico | Pronta |
| 3 | Agentes, IA (chat, base de conhecimento, créditos), suporte, WhatsApp | Pronta |
| 4 | Administração (empresas clientes, créditos, catálogo de agentes, integrações), equipe e funções, configurações (empresa, CRM, preferências), auditoria, primeiro acesso (troca de senha e Quiz) | Pronta |
| 5 | Telas antigas removidas do BACKEND-LUZA, que agora serve só a API (`/api/v1`) | Pronta |
| 6 | Central de agentes (`/central`): visão geral, conversas do WhatsApp, assumir/devolver/responder; chave do runtime em Administração | Pronta |

Todas as telas do produto rodam só aqui; o BACKEND-LUZA não tem mais interface. Os módulos ainda planejados (sem tela no produto) mostram o escopo, sem dados simulados.

## Como executar

Requisitos: Node.js 20.19+ e o BACKEND-LUZA rodando (com a API v1).

```bash
npm install
cp .env.example .env   # ajuste BACKEND_API_URL
npm run dev            # http://localhost:3000
```

| Variável | Uso |
|---|---|
| `BACKEND_API_URL` | Endereço da API do backend, usado só no servidor do frontend. |
| `APP_URL` | URL pública do frontend. Em `https://`, o cookie vira `Secure` com prefixo `__Host-`. |

Em produção, o backend deve ficar com `TRUST_PROXY=true` **somente** se só o frontend puder
alcançá-lo (rede interna), pois o frontend repassa o IP do usuário em `X-Forwarded-For`.

## Scripts

| Comando | Descrição |
|---|---|
| `npm run dev` / `npm run build` / `npm start` | Desenvolvimento, build e servidor de produção. |
| `npm run lint` / `npm run typecheck` | ESLint e TypeScript. |
