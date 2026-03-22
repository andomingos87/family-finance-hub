# Family Finance Hub

Aplicação web **mobile-first** para gestão de finanças familiares (receitas e despesas), com categorias dinâmicas, filtros, ordenação e suporte a recorrência e parcelamento. Stack: **React (Vite + TypeScript)**, **TanStack Query**, **Supabase** (Auth, Postgres, RLS, Edge Functions, Storage).

## Requisitos

- Node.js 20+
- Conta [Supabase](https://supabase.com) e projeto criado

## Configuração local

1. Copie `.env.example` para `.env.local` e preencha:

   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

2. Instale dependências e rode o dev server:

   ```bash
   npm install
   npm run dev
   ```

3. Aplique o schema no projeto Supabase:

   - Via **SQL Editor**: cole o conteúdo de [`supabase/migrations/20260322120000_init_schema.sql`](supabase/migrations/20260322120000_init_schema.sql) e execute; ou
   - Via [Supabase CLI](https://supabase.com/docs/guides/cli): `supabase db push` / `supabase migration up` conforme seu fluxo.

## Scripts

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Typecheck + build de produção |
| `npm run lint` | ESLint |
| `npm run preview` | Preview do build |

## Documentação

- [Backlog MVP e critérios de aceite](docs/BACKLOG-MVP.md)
- [Arquitetura](docs/architecture.md)
- [Modelo de dados](docs/data-model.md)
- [Gate de revisão](docs/REVIEW-GATE.md)
- [Edge Functions — públicas vs protegidas](docs/edge-functions-publicas-e-protegidas.md)
- [Rastreabilidade de mudanças](docs/TRACEABILITY.md)

## Edge Function `hello` (protegida)

Classificação: **protegida** (JWT obrigatório). Deploy **sem** `--no-verify-jwt`:

```bash
supabase functions deploy hello --project-ref awqtzoefutnfmnbomujt
```

Requer Supabase CLI autenticada no projeto. Ver tabela em [docs/edge-functions-publicas-e-protegidas.md](docs/edge-functions-publicas-e-protegidas.md).

## Estrutura principal

- `src/pages/` — telas (dashboard, receitas, despesas, categorias, login, novo lançamento)
- `src/components/` — listas e UI compartilhada
- `src/hooks/` — dados (React Query) e `useAuth`
- `src/lib/` — cliente Supabase, formatação, recorrência, onboarding de família
- `supabase/migrations/` — SQL de schema e RLS
