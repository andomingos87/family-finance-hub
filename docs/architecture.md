# Arquitetura — Family Finance Hub

## Visão geral

```mermaid
flowchart LR
  subgraph client [React SPA]
    UI[Páginas e componentes]
    RQ[TanStack Query]
    Auth[Supabase Auth session]
  end
  subgraph supa [Supabase]
    PG[(Postgres + RLS)]
    AuthSvc[Auth]
    EF[Edge Functions opcional]
    St[Storage opcional]
  end
  UI --> RQ
  RQ --> PG
  Auth --> AuthSvc
  UI --> Auth
  EF --> PG
  St --> UI
```

## Frontend

- **Vite + React + TypeScript** — build rápido e tipagem estrita.
- **React Router** — rotas `/`, `/receitas`, `/despesas`, `/categorias`, `/login`.
- **TanStack Query** — cache e invalidação de listas após mutações.
- **React Hook Form + Zod** — formulários e validação alinhada ao domínio.
- **CSS** — variáveis CSS e layout mobile-first; navegação inferior no mobile.

## Dados e segurança

- Cliente usa apenas `anon` key; toda autorização sensível é **RLS** no Postgres.
- Onboarding: após login, se não houver `family_members`, cria `families` + `family_members` (políticas permitem insert autenticado).

## Edge Functions

Reservadas para regras server-side ou jobs (ex.: extensão de séries). Classificação em [edge-functions-publicas-e-protegidas.md](./edge-functions-publicas-e-protegidas.md).
