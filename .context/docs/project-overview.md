## Project Overview

Family Finance Hub is a small, focused web app for tracking a family’s income and expenses in one place—so you can see what’s coming in, what’s going out, and what’s scheduled next. It’s built for households that want lightweight, day-to-day visibility (and fewer spreadsheet headaches) without needing a full accounting system.

## Codebase Reference

> **Detailed Analysis**: For complete symbol counts, architecture layers, and dependency graphs, see [`codebase-map.json`](./codebase-map.json).

## Quick Facts

- Root: `C:\Users\asdom\OneDrive\Documentos\Projetos\family-finance-hub`
- Languages: TypeScript (primary), JavaScript (supporting) — see [`codebase-map.json`](./codebase-map.json) for exact counts
- Key entry points:
  - App bootstrap: [`src/main.tsx`](../src/main.tsx)
  - Supabase Edge Function example: [`supabase/functions/hello/index.ts`](../supabase/functions/hello/index.ts)
- Full analysis: [`codebase-map.json`](./codebase-map.json)

## Entry Points

- Frontend application (Vite + React):
  - [`src/main.tsx`](../src/main.tsx)
- Supabase Edge Function(s):
  - [`supabase/functions/hello/index.ts`](../supabase/functions/hello/index.ts)

## Key Exports

The project’s most important reusable exports live in a few “surface area” modules (layout, auth context, hooks, feature utilities, and shared types). For the complete list (including symbol locations and counts), see:

- Full export inventory: [`codebase-map.json`](./codebase-map.json)

A few notable exported building blocks you’ll run into quickly:
- Layout: `AppLayout` (`src/layouts/AppLayout.tsx`)
- Auth: `AuthProvider`, `useAuth` (`src/contexts/*`, `src/hooks/useAuth.ts`)
- Transactions feature: `buildTransactionRows` and transaction schema types (`src/features/transactions/*`)
- Shared DB types: `Category`, `Family`, `TransactionRow`, and enums/types (`src/types/database.ts`)
- Data hooks: `useTransactions`, `useCategories` (`src/hooks/*`)

## File Structure & Code Organization

Top-level directories and what they’re for:

- `src/` — Main application source (React UI, pages, hooks, feature modules, shared types).
  - `src/pages/` — Route-level screens (Dashboard, Income, Expense, Categories, Login, Transaction entry).
  - `src/components/` — Reusable UI components (e.g., transaction listing + filtering/sorting).
  - `src/features/transactions/` — “Transactions” domain logic (schema/validation and building insert rows).
  - `src/contexts/` — React context providers (notably authentication).
  - `src/hooks/` — App-level hooks for auth and data access (transactions, categories).
  - `src/lib/` — Small shared utilities (formatting, recurrence/date helpers, bootstrap helpers).
  - `src/types/` — Shared TypeScript types representing the database/domain model.
- `supabase/` — Supabase configuration and Edge Functions.
  - `supabase/functions/` — Serverless functions (e.g., `hello` example).
- `docs/` — Project documentation (this file plus architecture/workflow/tooling references).
- `index.html` — Vite HTML entry template.
- `eslint.config.js` — Linting configuration.
- `package.json` / `package-lock.json` — Node dependencies and scripts.
- `README.md` — High-level repo readme (typically for installation and basic usage).
- `design-inspiration.jpg` — UI inspiration/asset used during design.
- `skills-lock.json` — Project-specific metadata (tooling/automation dependent).

For a deeper architecture view (including layers and dependencies), jump to [`architecture.md`](./architecture.md) and the generated [`codebase-map.json`](./codebase-map.json).

## Technology Stack Summary

The app is primarily a **TypeScript** codebase targeting the browser, built and served with **Vite**. The UI layer is implemented with **React** (TypeScript + `.tsx` components/pages), and the repository also contains **Supabase Edge Functions** (TypeScript) under `supabase/functions/`.

On the developer-experience side:
- **Package manager**: npm (see `package-lock.json`)
- **Build/dev server**: Vite (entry via `index.html` + `src/main.tsx`)
- **Linting**: ESLint (`eslint.config.js`)
- **Formatting**: (not explicitly shown here—if you don’t see Prettier config, formatting may be handled by editor defaults or ESLint rules)

## Core Framework Stack (optional)

On the frontend, the project follows a “pages + components + hooks” React structure:
- **Pages (`src/pages`)** define route-level behavior and compose feature components.
- **Hooks (`src/hooks`)** encapsulate data access and mutations (for example, transaction CRUD-like actions).
- **Contexts (`src/contexts`)** provide cross-cutting concerns like authentication state.

On the backend side (optional capability), **Supabase Edge Functions** provide a place for server-side logic when needed, without hosting a separate server.

For how these pieces fit together (and how dependencies are expected to flow), see [`architecture.md`](./architecture.md).

## UI & Interaction Libraries (optional)

The UI is implemented with React components under `src/components/` and page compositions under `src/pages/`. The most visible interaction-heavy component is the transaction list, which supports:
- sorting (via `SortKey`)
- filtering by kind (via `KindFilter`)
- status updates (via transaction hooks)

If you’re planning UI changes, start with:
- `src/components/TransactionList.tsx`
- the route pages in `src/pages/*`

Accessibility/theming/i18n considerations are not explicitly documented here; if those become requirements, they’re good candidates for a follow-up doc in `docs/` and a dedicated UI conventions section in [`architecture.md`](./architecture.md).

## Development Tools Overview (optional)

Most day-to-day work happens through npm scripts (defined in `package.json`) and Vite’s dev server. ESLint is configured at the repo root for consistent code quality.

For the practical “how we work” version (commands, expectations, branching/testing conventions), see:
- [`development-workflow.md`](./development-workflow.md)
- [`tooling.md`](./tooling.md)

## Getting Started Checklist

1. Install prerequisites:
   - Node.js (LTS recommended) and npm
2. Install dependencies:
   - `npm install`
3. Start the dev server:
   - `npm run dev`
4. Open the app locally:
   - Use the URL printed by Vite (commonly `http://localhost:5173`)
5. Sanity-check core flows:
   - Navigate to the main pages (Dashboard / Income / Expense / Categories)
   - Confirm login/auth flow via `LoginPage` if your environment is configured
6. Get familiar with the architecture and conventions:
   - Read [`architecture.md`](./architecture.md)
   - Skim [`development-workflow.md`](./development-workflow.md)
   - Review [`tooling.md`](./tooling.md)
7. When you need deeper code-level inventory:
   - Use [`codebase-map.json`](./codebase-map.json) to find symbol locations, layers, and dependencies quickly

## Next Steps (optional)

If you’re new to the product side of the project, a good next step is to align on “what good looks like”:
- Which household scenarios are in scope (single family, multi-member, shared categories)?
- What’s the expected workflow for adding income/expenses (one-off vs recurring vs installments)?
- What reporting matters most (month view, category breakdown, pending vs paid)?

Useful references while you explore:
- System design & boundaries: [`architecture.md`](./architecture.md)
- Day-to-day development habits: [`development-workflow.md`](./development-workflow.md)
- Local environment and scripts: [`tooling.md`](./tooling.md)
- Full code inventory and dependency view: [`codebase-map.json`](./codebase-map.json)
