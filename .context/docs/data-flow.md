## Data Flow & Integrations

This repository implements a client-side “family finance hub” application. Data primarily **enters** the system through authenticated user interactions (login, entering income/expense transactions, updating transaction status, managing categories), **moves** through a thin domain layer that normalizes/expands transaction input (recurrence, installments), and **exits** the system by being persisted and queried from the backing data platform (Supabase: Auth + Postgres via API). The UI is organized into pages and reusable components, while “service-like” behavior is implemented via hooks and feature modules.

Key characteristics of the data flow:

- **User-driven**: Most data movement starts from forms and UI events (submit, toggle status, filters/sorting).
- **Normalized domain models**: Shared database-facing shapes are defined in `src/types/database.ts` (e.g., `TransactionRow`, `Category`, `Family`).
- **Derived/expanded writes**: Transaction entry may be expanded into multiple persisted rows (recurrence schedule, installment dates) via `src/features/transactions/buildTransactionInserts.ts` and helpers in `src/lib/recurrence.ts`.
- **Session-gated**: Authentication state is provided app-wide by `AuthProvider`/`useAuth`, which gates access to protected routes and drives identity-aware queries.
- **Read patterns**: Feature hooks (e.g., `useTransactions`, `useCategories`) encapsulate retrieval and mutation logic, then feed components/pages such as `TransactionList` and `DashboardPage`.

For the overall system context and module boundaries, see [architecture.md](./architecture.md).

---

## Module Dependencies

Cross-module dependencies observed in the codebase (left depends on right):

- **`src/pages/**` → `src/layouts`, `src/components`, `src/hooks`, `src/features`, `src/lib`, `src/types`, `src/contexts`
  - Pages orchestrate UI composition, route-level decisions, and call hooks/features for data.
- **`src/components/**` → `src/types`, `src/lib`**
  - Components render domain data (`TransactionRow`, category types) and apply formatting/sorting.
- **`src/hooks/**` → `src/contexts`, `src/types`** (and the data client module, if present in the repo)
  - Hooks depend on auth context and database types to query/mutate in a typed way.
- **`src/contexts/**` → (external auth client)**
  - Context providers wrap external auth state and expose it to the component tree.
- **`src/features/transactions/**` → `src/lib`, `src/types`**
  - Transaction features depend on recurrence/format utilities and the canonical types.
- **`src/lib/**` → `src/types`** (light dependency)
  - Library utilities are mostly pure functions; some are domain-aware (e.g., recurrence frequency).
- **`src/layouts/**` → `src/contexts`, `src/components`**
  - Layouts commonly depend on auth state and shared UI building blocks.
- **`src/types/**` → (no internal dependencies expected)**
  - Types define the shared language for the rest of the app.

---

## Service Layer

This codebase uses **hooks and feature modules** as the effective “service layer” (client-side orchestration of I/O, caching, and domain logic). Key service-like entry points:

- **Authentication**
  - [`src/contexts/AuthProvider.tsx`](../src/contexts/AuthProvider.tsx) — provides session/user state to the app.
  - [`src/hooks/useAuth.ts`](../src/hooks/useAuth.ts) — consumes `AuthProvider` and exposes auth state to callers.

- **Categories**
  - [`src/hooks/useCategories.ts`](../src/hooks/useCategories.ts) — category read/query logic used by pages and components.

- **Transactions**
  - [`src/hooks/useTransactions.ts`](../src/hooks/useTransactions.ts)
    - `useTransactions` — read/query for transactions (typically filtered by month/kind).
    - `useDeleteTransaction` — mutation for removing persisted transactions.
    - `useUpdateTransactionStatus` — mutation for status transitions (e.g., pending → paid).
  - [`src/features/transactions/buildTransactionInserts.ts`](../src/features/transactions/buildTransactionInserts.ts)
    - `buildTransactionRows` — domain “write preparation” that expands user input into one-or-many `TransactionRow` inserts.

- **Bootstrap / tenant initialization**
  - [`src/lib/bootstrapFamily.ts`](../src/lib/bootstrapFamily.ts) — `ensureFamilyForUser` ensures a `Family` entity exists for the logged-in user (multi-tenant boundary).

Supporting domain utilities frequently used in service logic:

- [`src/lib/recurrence.ts`](../src/lib/recurrence.ts) — `generateRecurrenceDates`, `generateInstallmentDates`, `isDateInRange`.
- [`src/lib/format.ts`](../src/lib/format.ts) — `formatMoneyBRL`, `formatDateShort`.

---

## High-level Flow

At a high level, the system behaves like a client-side pipeline:

1. **Authenticate** the user (external auth provider via Supabase Auth).
2. **Ensure tenant context** exists (a `Family` record bound to the user).
3. **Capture user intent** via forms (income/expense entry, category management).
4. **Transform inputs** into database-ready shapes:
   - Validate/parse form values (transaction schema).
   - Expand recurrence/installments into discrete rows (`buildTransactionRows`).
5. **Persist** via the data API (Supabase PostgREST/SQL RPC depending on implementation).
6. **Query and render**:
   - Hooks fetch lists (transactions, categories).
   - Components apply sorting/filtering (`TransactionList`) and formatting (`formatMoneyBRL`).
7. **Mutate state** via user actions (status updates/deletes) and refresh derived UI.

### Mermaid: request-to-render flow

```mermaid
flowchart TB
  U[User] --> P[Pages: Income/Expense/Dashboard/Categories]
  P --> H[Hooks: useAuth/useTransactions/useCategories]
  H --> A[AuthProvider / Auth Context]
  H --> F[Features: buildTransactionRows]
  F --> L[Lib: recurrence + formatting helpers]
  H --> DB[(Supabase: Auth + Postgres API)]
  DB --> H
  H --> C[Components: TransactionList etc.]
  C --> U
```

---

## Internal Movement

### Collaboration model

- **Pages** act as coordinators:
  - Decide which hook(s) to call.
  - Provide view parameters (month selection, kind filters).
  - Bind user actions to mutations (delete, status changes).

- **Hooks** act as boundary adapters:
  - Own the “how to talk to the backend” logic.
  - Translate identity (from `useAuth`) into scoped queries (per family/user).
  - Return state suitable for rendering (loading/error/data) and mutation functions.

- **Feature modules** implement domain transformations:
  - `buildTransactionRows` converts a single form submission into multiple inserts when recurrence or installments are involved.
  - Recurrence utilities generate date schedules deterministically from input settings.

- **Types** provide a common contract:
  - `src/types/database.ts` defines the shapes that cross module boundaries, especially where data crosses the network boundary.

### Typical internal read path (transactions)

- `DashboardPage` (or `IncomePage`/`ExpensePage`) computes a target month.
- `useTransactions` is called with that month and optional kind filter.
- The hook queries the backend and returns `TransactionRow[]`.
- `TransactionList` sorts/groups/renders rows and exposes UI actions (toggle status).

### Typical internal write path (transaction entry)

- `TransactionEntryPage` routes to the correct form mode (income vs expense).
- Form values are parsed/validated (schema module in `src/features/transactions/transactionSchema.ts`).
- `buildTransactionRows` expands into N rows:
  - One row for a single transaction
  - Or multiple rows for recurrence/installments
- The resulting rows are inserted via the backend client from within a hook/page action.
- List pages re-query or update local cache/state to reflect changes.

---

## External Integrations

- **Supabase (Auth + Database)**
  - **Purpose**
    - Authentication/session management.
    - Persistence and querying of domain entities (`Family`, `Category`, `TransactionRow`, etc.).
  - **Authentication**
    - Session-based auth (JWT access token managed by Supabase client).
    - App-level access to auth state is exposed via `AuthProvider` and `useAuth`.
  - **Primary payload shapes (conceptual)**
    - `Family`: tenant/root entity for grouping data.
    - `FamilyMember`: associates users to a family.
    - `Category`: categorization for transactions.
    - `TransactionRow`: persisted row representing an income/expense entry instance.
    - Canonical typings: [`src/types/database.ts`](../src/types/database.ts)
  - **Retry strategy**
    - Client-driven. For idempotent reads, safe to retry on transient network errors.
    - For writes (insert/update/delete), prefer:
      - single-attempt + surface error to user, or
      - retry with jitter only if the operation is known idempotent (e.g., status update using deterministic keys).
    - If the repository uses a query library (e.g., React Query), align retries with its defaults and ensure mutation retries are conservative.
  - **Failure handling expectations**
    - Auth expiration → redirect to login / re-authenticate.
    - Permission errors (RLS) → show authorization error and prevent silent failures.
    - Network errors → show retry affordance.

> Note: This repository’s public symbol index references hooks/contexts/features but does not explicitly list the Supabase client module location. If the client wrapper exists (commonly `src/lib/supabaseClient.ts`), document it as the single integration point and ensure all hooks depend on it rather than instantiating clients ad hoc.

---

## Observability & Failure Modes

### Observability

As a client-heavy application, observability is typically achieved via:

- **Structured console logging** (development) around:
  - auth transitions (login/logout/session refresh)
  - mutations (transaction insert/delete/status update)
  - bootstrap actions (`ensureFamilyForUser`)
- **UI-level telemetry hooks** (if added) for:
  - mutation success/failure counts
  - API latency (time to list transactions/categories)
- **Backend-side observability** (Supabase):
  - Auth logs, Postgres logs, and RLS policy rejections
  - API error rates and latency

Recommended “flow health” signals to track (if/when instrumentation is introduced):

- Login success rate; session refresh failures
- `ensureFamilyForUser` success rate and time-to-complete
- Transaction insert failures by reason (validation vs network vs RLS)
- Transaction list query latency (p50/p95)
- Status update failure rate

### Failure modes and mitigations

- **Auth/session issues**
  - *Mode*: expired token, revoked session, missing user.
  - *Mitigation*: guard protected routes (see `Protected` in `src/App.tsx`), redirect to `LoginPage`, and clear stale cached data.

- **Tenant bootstrap failures**
  - *Mode*: `Family` not created; user lacks `FamilyMember` association.
  - *Mitigation*: `ensureFamilyForUser` should be called early (post-login) and treated as a blocking prerequisite for data queries.

- **Partial writes for recurrence/installments**
  - *Mode*: inserting multiple `TransactionRow`s fails mid-way, leaving partial state.
  - *Mitigation*:
    - Prefer backend-side transactional insert (RPC) when possible.
    - Or ensure the client batches inserts atomically if supported.
    - Consider adding a `batch_id`/group key to support compensating deletes if partial inserts occur.

- **RLS/policy mismatches**
  - *Mode*: reads return empty, writes fail with permission errors.
  - *Mitigation*: verify policies align with `Family` scoping; surface explicit errors in the UI.

- **Concurrency and stale views**
  - *Mode*: after a mutation, lists show stale data.
  - *Mitigation*: invalidate/refetch queries in `useTransactions`/`useCategories` or optimistically update local state with rollback on error.

---

## Related Resources

- [architecture.md](./architecture.md)
