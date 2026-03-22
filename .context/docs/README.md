# Documentation Hub (`docs/`)

Welcome to the **Family Finance Hub** documentation set. This folder contains “living” docs intended for developers working on the codebase: architecture notes, workflows, domain concepts, and integration details.

## How to use these docs

1. Start with **Project Overview** to understand what the app does and the major building blocks.
2. Read **Architecture Notes** to learn how the code is organized (`pages`, `components`, `features`, `lib`, `types`).
3. Use the remaining guides as references while developing (data flow, security, testing, and tooling).

## Documentation index

### Core Guides

- **[Project Overview](./project-overview.md)**  
  High-level description of the product, key user flows, and the main modules you’ll touch.

- **[Architecture Notes](./architecture.md)**  
  Code organization, boundaries, and how the app is composed (layouts → pages → components → hooks → features/lib/types).

- **[Development Workflow](./development-workflow.md)**  
  How to run the project locally, conventions, and how work should be structured (scripts, linting, formatting).

- **[Testing Strategy](./testing-strategy.md)**  
  What is tested, where tests live, and what to run before opening a PR.

- **[Glossary & Domain Concepts](./glossary.md)**  
  Definitions for domain concepts (family, members, categories, transactions, recurrence, status).

- **[Data Flow & Integrations](./data-flow.md)**  
  How data moves through the app, including Supabase usage patterns and where data shaping happens.

- **[Security & Compliance Notes](./security.md)**  
  Authentication, authorization boundaries, secrets handling, and safe defaults.

- **[Tooling & Productivity Guide](./tooling.md)**  
  Helpful commands, IDE recommendations, and repo-specific shortcuts.

## Repository snapshot (orientation)

At the repository root you’ll commonly use:

- `docs/` — This documentation set.
- `src/` — Application source (TypeScript/React).
- `supabase/` — Supabase configuration/migrations (if applicable).
- `package.json` — Scripts and dependencies.
- `vite.config.ts`, `tsconfig*.json`, `eslint.config.js` — Tooling configuration.

## Codebase map (where to look)

The project follows a pragmatic React + TypeScript structure:

- **Types (database/domain):** `src/types`  
  Shared types like `Family`, `Category`, `TransactionRow`, and enums such as `TransactionKind`, `TransactionStatus`, `RecurrenceFrequency`.

- **Reusable utilities:** `src/lib`  
  Pure helpers like:
  - `formatMoneyBRL`, `formatDateShort` (`src/lib/format.ts`)
  - recurrence generators (`src/lib/recurrence.ts`)
  - bootstrapping family records (`src/lib/bootstrapFamily.ts`)

- **Feature logic (transactions):** `src/features/transactions`  
  Transaction schemas and row-building logic:
  - `buildTransactionRows` (`src/features/transactions/buildTransactionInserts.ts`)
  - form schemas (`src/features/transactions/transactionSchema.ts`)

- **Hooks (data access / state):** `src/hooks`  
  Higher-level accessors such as:
  - `useAuth`
  - `useTransactions`, `useDeleteTransaction`, `useUpdateTransactionStatus`
  - `useCategories`

- **UI composition:**
  - Pages: `src/pages` (e.g., `DashboardPage`, `IncomePage`, `ExpensePage`, `CategoriesPage`, `LoginPage`)
  - Components: `src/components` (e.g., `TransactionList`)
  - Layouts: `src/layouts` (e.g., `AppLayout`)

- **Auth context/provider:**
  - `AuthProvider` (`src/contexts/AuthProvider.tsx`)
  - `AuthContextValue` (`src/contexts/auth-context.ts`)
  - `useAuth` (`src/hooks/useAuth.ts`)

## Conventions for adding/maintaining docs

- Keep docs **task-oriented**: explain *where to change something* and *how to verify it*.
- Prefer links to source files and exports rather than duplicating implementation details.
- When documenting behavior, include:
  - the relevant exported symbol(s),
  - the owning module (file),
  - and a minimal example (when practical).

## Quick pointers (common entry points)

- App shell/layout: `src/layouts/AppLayout.tsx`
- Routing & protected access: `src/App.tsx` (see `Protected`)
- Main mount: `src/main.tsx`
- Transactions UI: `src/components/TransactionList.tsx`
- Transaction entry flow: `src/pages/TransactionEntryPage.tsx`

---  

If you’re unsure where to start for a change:
- **UI change** → start at the relevant `src/pages/*Page.tsx`, then follow components/hooks.
- **Data/shape change** → start at `src/types/database.ts` and `src/features/transactions/*`.
- **Auth/session issue** → start at `src/contexts/*` and `src/hooks/useAuth.ts`.
