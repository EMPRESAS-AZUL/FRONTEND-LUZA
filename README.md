# FRONTEND-LUZA

Frontend da plataforma LuzaIA, começando pelo **CRM**. O visual segue o site LuzaIA (repositório
`LUZIA`): fundo noturno, verde da marca, fonte Satoshi, botões em pílula e os cartões do CRM
simulado do site. O domínio (campos, situações, etapas do funil, origens e segmentos) espelha o
backend `EMPRESAS-AZUL/BACKEND-LUZA-` (Prisma `schema.prisma` e `src/features/crm`).

## Telas

| Rota | O que faz |
|---|---|
| `#/crm` | Visão geral: valor em negociação, previsão ponderada, funil por etapa, próximas atividades e leads recentes |
| `#/crm/pipeline` | Kanban do funil com arrastar e soltar (mouse, toque e teclado) e filtros |
| `#/crm/leads` | Lista por situação, busca e responsável |
| `#/crm/leads/novo` | Cadastro de lead |
| `#/crm/leads/:id` | Detalhe do lead: contato, situação, conversão em cliente, oportunidades, atividades e anotações |
| `#/crm/clientes` | Lista de clientes PF/PJ; `?c=<id>` abre o detalhe |
| `#/crm/oportunidades` | Lista de oportunidades; `?op=<id>` abre o detalhe e `?nova=1` o cadastro |
| `#/crm/atividades` | Atividades atrasadas, de hoje e próximas, com conclusão em um clique |

## Dados

O backend ainda não expõe uma API HTTP para o CRM: ele usa server actions do Next.js. Por isso,
nesta primeira versão, `src/api/store.ts` guarda os dados no navegador (`localStorage`), começando
pelos dados de exemplo de `src/api/sample.ts` (pessoas e valores fictícios). As ações têm os mesmos
nomes das do backend (`createLead`, `convertLead`, `moveDeal`, `createActivity`...). Quando o
backend publicar as rotas HTTP, só `store.ts` troca de implementação; as telas continuam iguais.

## Como rodar

```bash
npm install
npm run dev
```

```bash
npm run build
```

Stack: Vite 8, React 19, TypeScript, Tailwind CSS 4, React Router, dnd-kit e Lucide.
