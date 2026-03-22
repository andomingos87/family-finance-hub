## Architecture Notes

Family Finance Hub is a single-page web application built as a modular front-end codebase with a thin backend surface provided by Supabase (database + auth + edge functions). The architecture deliberately keeps *domain rules and data-shaping logic in the client* while delegating persistence, authentication, and authorization enforcement to Supabase.

The design emphasizes:

- **Clear separation between UI composition and domain/data logic**: React pages and components focus on rendering and interaction; transaction-building, recurrence generation, formatting, and schema validation live in dedicated modules.
- **A lightweight domain layer**: rather than introducing a full DDD stack (entities/aggregates/repositories), the project uses “feature modules” under `src/features/*` and `src/lib/*` to encapsulate domain rules (e.g., recurrence and transaction insert construction).
- **Type-first contracts**: database/domain contracts are centralized in `src/types/database.ts` and consumed across hooks, UI, and feature modules to keep data flow consistent.
- **Hook-driven data access**: application code interacts with data through React hooks (e.g., `useTransactions`, `useCategories`) which serve as the seam between UI and external services.

This structure aims to be maintainable for a small team: predictable module boundaries, minimal indirection, and strong typing, while still leaving room to evolve into more formal layers if complexity grows.

---

## System Architecture Overview

**Topology:** modular front-end monolith (single React app) backed by **Supabase** services. There is also at least one **Supabase Edge Function** (`supabase/functions/hello/index.ts`) that demonstrates/hosts server-side logic.

**Deployment model (typical):**
- Static front-end built with Vite and deployed to a static host/CDN.
- Supabase provides:
  - Authentication (client obtains session/JWT)
  - Database access over HTTPS via Supabase client
  - Optional serverless functions (Edge Functions) for privileged workflows

**Request traversal & control pivots:**
1. **Browser → React entrypoint**: `src/main.tsx` bootstraps the React application and mounts it into `index.html`.
2. **Routing / page composition**: pages under `src/pages/` (e.g., `DashboardPage`, `IncomePage`) define top-level UI states and orchestrate components.
3. **Data access seam via hooks**: pages/components call hooks such as `useTransactions`/`useCategories`. These hooks encapsulate:
   - Query construction
   - Loading/error state
   - Mutation operations (delete/update status)
4. **Domain/data shaping**:
   - `src/features/transactions/*` shapes user input into database-ready structures (e.g., `buildTransactionRows`).
   - `src/lib/recurrence.ts` computes recurrence/instalment dates.
   - `src/features/transactions/transactionSchema.ts` defines and validates form payloads.
5. **Persistence boundary**: hooks (and supporting libs) interact with Supabase. Auth state is provided through `AuthProvider`/`useAuth`. Authorization is expected to be enforced at the Supabase layer (RLS policies), with the client treating Supabase as the source of truth.
6. **Optional server-side execution**: for use cases requiring trusted execution (e.g., admin tasks, secure fan-out), an Edge Function can be used. The included `hello` function indicates this pattern is available.

---

## Architectural Layers

- **Application Entry & Composition**: bootstrapping, global providers, and top-level composition (`src/main.tsx`, `src/App.tsx`)
- **Layouts**: shared page shells and navigation framing (`src/layouts/`)
- **Pages (Route-level UI)**: route components that orchestrate hooks and compose UI (`src/pages/`)
- **Components (Reusable UI)**: reusable presentational and interactive components (`src/components/`)
- **Hooks (Data/State Access Layer)**: React hooks acting as the primary seam between UI and data services (`src/hooks/`)
- **Contexts (Cross-cutting State)**: global state providers, especially authentication (`src/contexts/`)
- **Features (Domain Logic Modules)**: feature-scoped domain logic and transformations (notably transactions) (`src/features/transactions/`)
- **Shared Libraries / Utilities**: formatting, recurrence generation, bootstrap helpers (`src/lib/`)
- **Types (Contracts)**: shared TypeScript contracts for domain/database structures (`src/types/`)
- **Supabase Functions (Serverless)**: Edge Functions providing server-side endpoints (`supabase/functions/`)

> See [`codebase-map.json`](./codebase-map.json) for complete symbol counts and dependency graphs.

---

## Detected Design Patterns

| Pattern | Confidence | Locations | Description |
|---------|------------|-----------|-------------|
| Provider/Context (Dependency Injection for auth state) | 90% | [`src/contexts/AuthProvider.tsx`](../src/contexts/AuthProvider.tsx), [`src/contexts/auth-context.ts`](../src/contexts/auth-context.ts), [`src/hooks/useAuth.ts`](../src/hooks/useAuth.ts) | `AuthProvider` supplies an auth context (`AuthContextValue`) consumed through `useAuth`, centralizing session/user state and reducing prop drilling. |
| Custom Hooks as a Data Access Layer | 85% | [`src/hooks/useTransactions.ts`](../src/hooks/useTransactions.ts), [`src/hooks/useCategories.ts`](../src/hooks/useCategories.ts) | Hooks encapsulate fetching and mutations, providing a stable API to pages/components and isolating Supabase interaction and query logic. |
| Feature Module (Vertical Slice) | 80% | [`src/features/transactions/`](../src/features/transactions/) | Transaction-related concerns (schema/validation, row construction) are grouped by feature rather than purely technical layers, improving locality of change. |
| Strategy (Recurrence by frequency) | 70% | [`src/lib/recurrence.ts`](../src/lib/recurrence.ts) | Recurrence generation varies based on `RecurrenceFrequency`; logic is selected by frequency (via helper(s) like `addByFrequency`) to produce date sequences. |
| Schema-based Validation / Parsing | 70% | [`src/features/transactions/transactionSchema.ts`](../src/features/transactions/transactionSchema.ts) | Form payloads are validated/parsed into strongly-typed shapes (`IncomeFormParsed`, `ExpenseFormParsed`), reducing runtime errors at persistence boundaries. |

---

## Entry Points

- [`src/main.tsx`](../src/main.tsx) — front-end bootstrap (mount React app; global providers are typically composed from here or from `App.tsx`)
- [`supabase/functions/hello/index.ts`](../supabase/functions/hello/index.ts) — Supabase Edge Function entrypoint (server-side execution)

---

## Public API

| Symbol | Type | Location |
|--------|------|----------|
| `AppLayout` | function | [`src/layouts/AppLayout.tsx`](../src/layouts/AppLayout.tsx) |
| `AuthContextValue` | type | [`src/contexts/auth-context.ts`](../src/contexts/auth-context.ts) |
| `AuthProvider` | function | [`src/contexts/AuthProvider.tsx`](../src/contexts/AuthProvider.tsx) |
| `BuildArgs` | type | [`src/features/transactions/buildTransactionInserts.ts`](../src/features/transactions/buildTransactionInserts.ts) |
| `buildTransactionRows` | function | [`src/features/transactions/buildTransactionInserts.ts`](../src/features/transactions/buildTransactionInserts.ts) |
| `CategoriesPage` | function | [`src/pages/CategoriesPage.tsx`](../src/pages/CategoriesPage.tsx) |
| `Category` | interface | [`src/types/database.ts`](../src/types/database.ts) |
| `CategoryKind` | type | [`src/types/database.ts`](../src/types/database.ts) |
| `DashboardPage` | function | [`src/pages/DashboardPage.tsx`](../src/pages/DashboardPage.tsx) |
| `ensureFamilyForUser` | function | [`src/lib/bootstrapFamily.ts`](../src/lib/bootstrapFamily.ts) |
| `EntryMode` | type | [`src/types/database.ts`](../src/types/database.ts) |
| `ExpenseFormParsed` | type | [`src/features/transactions/transactionSchema.ts`](../src/features/transactions/transactionSchema.ts) |
| `ExpenseFormValues` | type | [`src/features/transactions/transactionSchema.ts`](../src/features/transactions/transactionSchema.ts) |
| `ExpenseKind` | type | [`src/types/database.ts`](../src/types/database.ts) |
| `ExpensePage` | function | [`src/pages/ExpensePage.tsx`](../src/pages/ExpensePage.tsx) |
| `Family` | interface | [`src/types/database.ts`](../src/types/database.ts) |
| `FamilyMember` | interface | [`src/types/database.ts`](../src/types/database.ts) |
| `formatDateShort` | function | [`src/lib/format.ts`](../src/lib/format.ts) |
| `formatMoneyBRL` | function | [`src/lib/format.ts`](../src/lib/format.ts) |
| `FormKind` | type | [`src/features/transactions/buildTransactionInserts.ts`](../src/features/transactions/buildTransactionInserts.ts) |
| `generateInstallmentDates` | function | [`src/lib/recurrence.ts`](../src/lib/recurrence.ts) |
| `generateRecurrenceDates` | function | [`src/lib/recurrence.ts`](../src/lib/recurrence.ts) |
| `IncomeFormParsed` | type | [`src/features/transactions/transactionSchema.ts`](../src/features/transactions/transactionSchema.ts) |
| `IncomeFormValues` | type | [`src/features/transactions/transactionSchema.ts`](../src/features/transactions/transactionSchema.ts) |
| `IncomePage` | function | [`src/pages/IncomePage.tsx`](../src/pages/IncomePage.tsx) |
| `IncomeSource` | type | [`src/types/database.ts`](../src/types/database.ts) |
| `isDateInRange` | function | [`src/lib/recurrence.ts`](../src/lib/recurrence.ts) |
| `KindFilter` | type | [`src/components/TransactionList.tsx`](../src/components/TransactionList.tsx) |
| `LoginPage` | function | [`src/pages/LoginPage.tsx`](../src/pages/LoginPage.tsx) |
| `RecurrenceFrequency` | type | [`src/types/database.ts`](../src/types/database.ts) |
| `SortKey` | type | [`src/components/TransactionList.tsx`](../src/components/TransactionList.tsx) |
| `TransactionEntryPage` | function | [`src/pages/TransactionEntryPage.tsx`](../src/pages/TransactionEntryPage.tsx) |
| `TransactionKind` | type | [`src/types/database.ts`](../src/types/database.ts) |
| `TransactionList` | function | [`src/components/TransactionList.tsx`](../src/components/TransactionList.tsx) |
| `TransactionRow` | interface | [`src/types/database.ts`](../src/types/database.ts) |
| `TransactionStatus` | type | [`src/types/database.ts`](../src/types/database.ts) |
| `useAuth` | function | [`src/hooks/useAuth.ts`](../src/hooks/useAuth.ts) |
| `useCategories` | function | [`src/hooks/useCategories.ts`](../src/hooks/useCategories.ts) |
| `useDeleteTransaction` | function | [`src/hooks/useTransactions.ts`](../src/hooks/useTransactions.ts) |
| `useTransactions` | function | [`src/hooks/useTransactions.ts`](../src/hooks/useTransactions.ts) |
| `useUpdateTransactionStatus` | function | [`src/hooks/useTransactions.ts`](../src/hooks/useTransactions.ts) |

---

## Internal System Boundaries

The most relevant internal seams are organized around **UI**, **domain shaping**, and **persistence/auth**:

- **Auth boundary**
  - **Owner**: `src/contexts/*` + `src/hooks/useAuth.ts`
  - **Contract**: `AuthContextValue`
  - **Responsibility**: surface the authenticated user/session state and guard access to the rest of the app.
  - **Enforcement**: final authorization should be enforced by Supabase RLS; the client should treat failures as expected and handle them gracefully.

- **Transactions bounded slice**
  - **Owner**: `src/features/transactions/*`, `src/hooks/useTransactions.ts`, related pages/components
  - **Contracts**: `TransactionRow`, `TransactionKind`, `TransactionStatus`, plus parsed form types
  - **Responsibility**: normalize user-entered form data into database-ready rows (`buildTransactionRows`) and ensure recurrence/instalment schedules are computed consistently (`src/lib/recurrence.ts`).

- **Categories slice**
  - **Owner**: `src/hooks/useCategories.ts`, `src/pages/CategoriesPage.tsx`
  - **Contract**: `Category`, `CategoryKind`
  - **Responsibility**: manage read/write of categories and present consistent labeling/filtering in the UI.

- **Formatting boundary**
  - **Owner**: `src/lib/format.ts`
  - **Responsibility**: standardize currency/date presentation (e.g., BRL), keeping locale rules out of UI components.

**Data ownership & sync strategy:**
- Supabase database is the system of record.
- Client state is derived and ephemeral (hook state + React component state).
- Where “bootstrap” behavior exists (e.g., `ensureFamilyForUser`), it should be treated as idempotent initialization against the database.

---

## External Service Dependencies

- **Supabase (Auth + Postgres + API + Edge Functions)**
  - **Usage**: authentication/session management; CRUD operations for transactions/categories/family; optional server-side logic via Edge Functions.
  - **Authentication**: typically JWT-based sessions managed by Supabase client; requests include bearer tokens automatically when using the client SDK.
  - **Failure considerations**:
    - Network/API failures must be handled in hooks (retry/backoff decisions, user messaging).
    - Authorization failures should be expected (RLS) and surfaced as non-fatal UI states.
  - **Rate limits**: depend on Supabase plan; design assumes UI should avoid chatty polling and prefer coarse refresh triggers.

- **Static hosting/CDN (implicit)**
  - **Usage**: serves Vite build output and `index.html`.
  - **Failure considerations**: SPA routing requires proper rewrite rules to `index.html`.

---

## Key Decisions & Trade-offs

- **Client-centric domain logic (transaction shaping/recurrence)**
  - **Why**: faster iteration, fewer backend changes, and immediate feedback on user input.
  - **Trade-off**: domain invariants must be kept consistent with database constraints/RLS; some validations ideally also exist server-side for defense in depth.

- **Hook-based data access instead of explicit repository classes**
  - **Why**: idiomatic for React; keeps call sites simple and integrates naturally with component lifecycles.
  - **Trade-off**: without strict conventions, hooks can accumulate mixed concerns (query + mapping + UI state). Keeping hooks thin and delegating shaping to `src/features/*` mitigates this.

- **Type-first shared contracts in `src/types/database.ts`**
  - **Why**: reduces drift between UI and persisted shapes, improves refactoring safety.
  - **Trade-off**: if database schema changes frequently, types must be updated promptly; consider generating types from Supabase schema in the future.

---

## Diagrams

### High-level component & control flow

```mermaid
flowchart LR
  U[User Browser] --> V[Vite/SPA: index.html + bundle]
  V --> R[React App\nsrc/main.tsx]
  R --> P[Pages\nsrc/pages]
  P --> C[Components\nsrc/components]
  P --> H[Hooks\nsrc/hooks]
  C --> H
  H --> D[Domain/Feature logic\nsrc/features + src/lib]
  H --> S[Supabase SDK/API]
  S --> DB[(Postgres + RLS)]
  S --> AU[Auth]
  S --> EF[Edge Functions\nsupabase/functions]
```

---

## Risks & Constraints

- **Authorization correctness depends on Supabase policies**: the client should not be considered a trusted enforcement point. Ensure Row Level Security policies are comprehensive for family scoping and transaction/category access.
- **Time/date complexity**: recurrence and installment generation is inherently edge-case heavy (time zones, month boundaries). Keep date handling consistent and covered with tests as complexity grows.
- **Growing domain complexity in hooks**: as features expand (budgets, reports), avoid embedding domain decisions inside UI hooks; push computation into `src/features/*`.
- **Performance constraints**: transaction lists can grow; sorting/filtering in `TransactionList` may become expensive client-side. Consider pagination or server-side filtering if dataset size increases.

---

## Top Directories Snapshot

- `docs/` — architecture and project documentation (≈ 3–10 files)
- `src/` — front-end application source (components, pages, hooks, features, types) (≈ 30–80 files)
- `supabase/` — Supabase configuration and Edge Functions (≈ 5–20 files)
- `public/` (if present) — static assets served as-is (≈ 0–20 files)
- `node_modules/` (generated) — dependencies (not versioned)
- Root config files (single files):
  - `package.json`, `package-lock.json`
  - `index.html`
  - `eslint.config.js`
  - `README.md`
  - `skills-lock.json`
  - `design-inspiration.jpg`

> Counts are approximate and intended for orientation; see the repository tree and [`codebase-map.json`](./codebase-map.json) for detailed analysis.

---

## Related Resources

- [project-overview.md](./project-overview.md) — goals, scope, and primary workflows
- [data-flow.md](./data-flow.md) — request/data movement through UI, hooks, and persistence
- [codebase-map.json](./codebase-map.json) — symbol inventory, dependency graph, and file-level metadata
