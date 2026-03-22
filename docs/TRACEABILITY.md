# Rastreabilidade de mudanças

## 2026-03-22 — Implementação MVP (plano executável)

### O que mudou

- Projeto frontend criado com Vite + React + TypeScript, roteamento, TanStack Query, formulários com Zod.
- Cliente Supabase com onboarding automático de família e categorias iniciais ([`src/lib/bootstrapFamily.ts`](../src/lib/bootstrapFamily.ts)).
- Páginas: dashboard unificado, receitas, despesas, categorias, login, novo lançamento (recorrente/parcelado gerando instâncias).
- Migration inicial Postgres + RLS por família ([`supabase/migrations/20260322120000_init_schema.sql`](../supabase/migrations/20260322120000_init_schema.sql)).
- Edge Function exemplo `hello` (protegida) em [`supabase/functions/hello`](../supabase/functions/hello).
- Documentação: backlog, arquitetura, modelo de dados, gate de revisão, classificação de Edge Functions.

### Por quê

- Entregar o escopo do plano MVP com base auditável (código + SQL + docs).

### Evidências

- `npm run build` — sucesso (TypeScript + Vite).
- `npm run lint` — sucesso.

### Pendências operacionais (humano / ambiente)

- Aplicar migration no projeto Supabase real (se ainda não aplicada).
- Configurar variáveis `VITE_SUPABASE_*` em `.env.local`.

### Deploy Edge Function

- **Função:** `hello` (protegida, sem `--no-verify-jwt`).

- **Comando:** `npx supabase functions deploy hello --project-ref awqtzoefutnfmnbomujt`

- **Resultado (2026-03-22):** deploy concluído com sucesso no projeto `awqtzoefutnfmnbomujt` (CLI via `npx supabase`).
