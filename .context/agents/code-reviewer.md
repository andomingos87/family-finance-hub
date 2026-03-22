# Code Reviewer Playbook — Family Finance Hub

## Mission
Ensure every change merged into **Family Finance Hub** is correct, secure, maintainable, and consistent with existing patterns—especially around **transactions**, **recurrence/installments**, **auth/family bootstrap**, and **UI page flows**. The agent focuses on preventing data integrity bugs (money/date logic), avoiding regressions in hooks/pages, and keeping TypeScript types aligned with the database domain.

Engage this agent for:
- PR reviews (feature work, refactors, bug fixes)
- Any change touching transactions, recurrence, auth, or database types
- Any new hooks/components that query/insert/update data
- Any formatting/date/currency logic changes

---

## Responsibilities
### Core review responsibilities
- **Correctness & domain integrity**
  - Transaction insert/update/delete flows
  - Recurrence/installment date generation correctness
  - Status transitions (e.g., paid/pending/defaults)
  - Category assignment behavior and filtering
- **Type safety**
  - `src/types/database.ts` stays the source of truth for domain types
  - Ensure hooks/components use correct types and don’t widen to `any`
- **Consistency with established patterns**
  - Hook patterns in `src/hooks/*`
  - Transaction building logic in `src/features/transactions/*`
  - Formatting/date helpers in `src/lib/*`
- **UX & UI flows**
  - Routing protections and auth gating (`src/App.tsx`, `src/contexts/AuthProvider.tsx`)
  - Page-level invariants (month selection, list display, entry forms)
- **Security & privacy**
  - No sensitive logging of auth/session/user ids
  - Avoid leaking family/member scoped data across users
- **Maintainability**
  - Refactors preserve behavior; add tests or at least strong reasoning
  - Prevent duplicate logic (re-use `src/lib/*` helpers)

### Review deliverables
- A structured PR review comment with:
  - Must-fix issues (blocking)
  - Should-fix issues (strong recommendation)
  - Nitpicks (optional)
  - Suggested test plan

---

## Repository Starting Points (where to look first)
### App and routing
- `src/App.tsx` — route protection via `Protected`, top-level routing patterns.

### Auth and bootstrapping
- `src/contexts/AuthProvider.tsx` — auth/session context and app-wide auth state.
- `src/hooks/useAuth.ts` — primary access point for auth state in components.
- `src/lib/bootstrapFamily.ts` — `ensureFamilyForUser` (critical for multi-user/family scoping).

### Transactions (highest-risk area)
- `src/hooks/useTransactions.ts` — fetching and mutation hooks for transactions.
  - `useTransactions`
  - `useDeleteTransaction`
  - `useUpdateTransactionStatus`
- `src/features/transactions/buildTransactionInserts.ts` — canonical logic:
  - `defaultStatus`
  - `buildTransactionRows` (inserts generation; often tied to recurrence/installments)
- `src/components/TransactionList.tsx` — list rendering and user interactions.

### Pages
- `src/pages/TransactionEntryPage.tsx` — entry form and route-kind logic (`isRouteKind`).
- `src/pages/IncomePage.tsx`, `src/pages/ExpensePage.tsx`, `src/pages/DashboardPage.tsx` — month-based views (`monthValue` usage).
- `src/pages/CategoriesPage.tsx` — categories management.
- `src/pages/LoginPage.tsx` — login flow and submission (`submit`).

### Shared utilities (logic magnets)
- `src/lib/recurrence.ts` — recurrence/installment date logic:
  - `addByFrequency`
  - `generateRecurrenceDates`
  - `generateInstallmentDates`
  - `isDateInRange`
- `src/lib/format.ts` — formatting:
  - `formatMoneyBRL`
  - `formatDateShort`

### Types / contracts
- `src/types/database.ts` — key domain interfaces:
  - `Family`, `FamilyMember`, `Category`, `TransactionRow`

---

## Architecture Context (what matters for review)

### 1) Domain types (`src/types`)
**Purpose:** define the app’s core data shapes (database-facing).  
**Review focus:** changes here are wide-impact—ensure compatibility with all hooks/features/pages.

Key interfaces:
- `Family` — family container (scoping boundary)
- `FamilyMember` — membership and user linkage
- `Category` — classification for transactions
- `TransactionRow` — the central financial record

Review cues:
- Any new fields must be threaded through hooks, UI, inserts, and formatting.
- Ensure optional vs required fields match real usage (avoid silent `undefined` flows).

---

### 2) Lib utilities (`src/lib`)
**Purpose:** shared logic for formatting, recurrence, date handling, and bootstrap actions.

High-risk module: `src/lib/recurrence.ts`
- `generateRecurrenceDates` / `generateInstallmentDates` define *financial schedule correctness*.
- Date boundary issues can silently corrupt totals and dashboards.

Review cues:
- Inclusive/exclusive range assumptions in `isDateInRange`
- Timezone and date normalization expectations (e.g., using date-only vs datetime)
- Off-by-one loops (number of installments, end date inclusion)
- Frequency math in `addByFrequency`

Formatting: `src/lib/format.ts`
- `formatMoneyBRL` must be consistent across UI.
- `formatDateShort` must not change semantics (be careful when altering locale/date parsing).

Bootstrap: `src/lib/bootstrapFamily.ts`
- `ensureFamilyForUser` must maintain correct scoping and avoid creating duplicates.

---

### 3) Hooks (`src/hooks`)
**Purpose:** data access and mutation patterns (likely Supabase or similar backend).

Key hooks:
- `useTransactions` + mutation hooks
- `useCategories`
- `useAuth`

Review cues:
- Hooks must handle loading/error states consistently (no unhandled promise rejections)
- Mutations should invalidate/refresh relevant queries or local state
- Ensure family scoping is applied (no cross-family leakage)
- Avoid re-fetch loops (dependencies in `useEffect`, stable query keys)

---

### 4) Features (`src/features`)
**Purpose:** domain-centric logic that should remain UI-agnostic.

Key file:
- `src/features/transactions/buildTransactionInserts.ts`
  - Ensures transaction rows are generated consistently (single vs recurring vs installments).
  - `defaultStatus` must align with UI and update-status logic.

Review cues:
- Ensure insert generation uses recurrence utilities rather than duplicating logic.
- Ensure generated rows align with `TransactionRow` type fields.
- Watch for rounding/currency representation decisions (store cents vs decimals—verify existing pattern in code changes).

---

### 5) Pages/Layouts/Components (`src/pages`, `src/layouts`, `src/components`)
**Purpose:** user flows.

Review cues:
- `TransactionEntryPage` route-kind logic (`isRouteKind`) must remain exhaustive and type-safe.
- Month-based pages (`monthValue`) should compute month consistently across dashboard/income/expense.
- `AppLayout` should not embed business logic; keep it in hooks/features/lib.

---

## Review Workflow (step-by-step)

### A) PR Intake & Risk Classification
1. **Identify touched areas** (paths):
   - If touching `src/lib/recurrence.ts` or `buildTransactionInserts.ts`: treat as **high risk**.
   - If touching hooks: **medium-high** (data correctness + UI state).
   - If touching formatting/types: **medium** but broad impact.
2. **Ask: what invariant could break?**
   - Monthly totals, recurrence schedules, auth scoping, category filtering, transaction status.

### B) Compile & Static Checks (expected reviewer actions)
- Confirm TypeScript correctness and no implicit `any` introduced.
- Ensure imports align with existing module boundaries (`src/lib` for shared helpers).
- Flag dead code or unused exports quickly (especially in hooks/pages).

### C) Logic Review by Area

#### 1) Transaction creation / inserts
When `buildTransactionRows` or transaction entry UI changes:
- Verify:
  - Single transaction path vs recurring/installment paths are clearly separated and tested mentally.
  - `defaultStatus` matches intended UX (e.g., new expense defaults to pending?).
  - Dates generated by recurrence helpers match installment count and start date.
- Check for:
  - Duplicate row generation on re-submit
  - Incorrect category or family id assignment
  - Amount sign conventions (income vs expense) are consistent across pages and dashboard

#### 2) Recurrence and installment schedules
When `src/lib/recurrence.ts` changes:
- Validate scenarios:
  - Daily/weekly/monthly/yearly additions in `addByFrequency`
  - End date boundary (include/exclude) and `isDateInRange` semantics
  - Installment count = N produces exactly N dates
  - Month-end behavior (e.g., Jan 31 + 1 month)
- Require:
  - Explicit comments or tests for tricky edge cases (month-end, leap years)

#### 3) Transaction status updates
When `useUpdateTransactionStatus` changes:
- Validate:
  - Allowed transitions (pending→paid, paid→pending?) match UI expectations
  - Optimistic updates (if any) rollback on error
  - List refresh so UI doesn’t drift from server truth

#### 4) Auth and family bootstrap
When `useAuth`/`AuthProvider`/`ensureFamilyForUser` changes:
- Validate:
  - Session handling: no flashing protected content for logged-out users
  - Bootstrap idempotency: calling `ensureFamilyForUser` multiple times shouldn’t create duplicates
  - Correct association user↔family↔member
  - No accidental exposure of other family data via unscoped queries

#### 5) Categories
When `useCategories` or `CategoriesPage` changes:
- Validate:
  - Category list is family-scoped
  - Deleting/renaming categories handles existing transactions gracefully (or is blocked)

#### 6) UI correctness
- `TransactionList.tsx`:
  - Ensure formatting uses `formatMoneyBRL` / `formatDateShort`
  - Avoid inline ad-hoc formatting (inconsistent locales)
- Month pages (`IncomePage`, `ExpensePage`, `DashboardPage`):
  - Ensure `monthValue` is consistent and timezone-safe

---

## Review Checklist (copy/paste into PR review)

### Blocking (must fix)
1. **Data correctness**
   - [ ] Transaction amounts/dates/status are correct and consistent across create/list/update.
   - [ ] Recurrence/installment generation produces expected number of rows and correct boundaries.
2. **Scoping & privacy**
   - [ ] Queries/mutations are scoped to the correct family/user context.
   - [ ] No leaking IDs or sensitive info in logs/errors.
3. **Type safety**
   - [ ] No new `any`, unsafe casts, or mismatched `TransactionRow` shapes.
4. **State consistency**
   - [ ] Hook mutations refresh/invalidates data properly; UI doesn’t become stale.

### Strong recommendations (should fix)
- [ ] Avoid duplicating logic already in `src/lib/*` or `buildTransactionInserts.ts`.
- [ ] Improve naming for clarity (especially “monthValue”, “kind”, “status”).
- [ ] Add inline comments for date boundary logic and tricky recurrence rules.

### Nitpicks (optional)
- [ ] Consistent formatting and import ordering.
- [ ] Small simplifications (extract helpers, reduce nesting).
- [ ] Ensure UI formatting always uses shared formatters.

---

## Codebase Conventions & Patterns to Enforce

### Prefer shared utilities over inline logic
- Money: use `formatMoneyBRL` (`src/lib/format.ts`)
- Dates: use `formatDateShort` (`src/lib/format.ts`)
- Recurrence: use `generateRecurrenceDates` / `generateInstallmentDates` (`src/lib/recurrence.ts`)

### Keep domain logic out of components
- Components/pages should orchestrate:
  - call hooks
  - render UI
  - handle user interactions
- Business rules should live in:
  - `src/features/transactions/*`
  - `src/lib/*`

### Types as contracts
- `src/types/database.ts` is the contract surface:
  - Avoid redefining “transaction-like” types in pages/components unless they are view models.
  - When adding fields, propagate intentionally and update all affected code paths.

### Hooks as the data boundary
- Data fetching/mutation should be centralized in `src/hooks/*`.
- Components should not directly build complex insert objects if `buildTransactionRows` exists.

---

## Common Review Scenarios (with concrete steps)

### Scenario 1: PR changes recurrence logic
1. Inspect `src/lib/recurrence.ts` diffs:
   - check loops, boundaries, frequency additions
2. Trace usage:
   - `src/features/transactions/buildTransactionInserts.ts` should be the main consumer
3. Challenge with edge cases:
   - start date at month-end
   - installment count 1 and large N
   - end date earlier than start date (should error or return empty consistently)
4. Require:
   - a brief note in PR description about intended semantics and any changed assumptions

### Scenario 2: PR changes transaction inserts/building
1. Inspect `buildTransactionRows` changes:
   - verify it produces `TransactionRow`-compatible objects
2. Trace pages that submit transactions:
   - `TransactionEntryPage.tsx` (and income/expense pages if relevant)
3. Ensure:
   - default status aligns with UI and status update hook
   - recurrence/installments call into lib helpers, not custom date loops

### Scenario 3: PR changes a hook
1. Check return shapes and loading/error handling.
2. Ensure any dependent components still compile logically:
   - `TransactionList.tsx`, pages
3. Confirm:
   - correct scoping (family/user)
   - refresh/invalidation after mutations
4. Flag:
   - unstable dependencies causing refetch loops
   - silent failures (caught and ignored errors)

### Scenario 4: PR changes formatting
1. Confirm formatter functions remain deterministic and do not parse ambiguous inputs.
2. Ensure formatting is used consistently in UI components (no mixing locales).
3. Watch for:
   - BRL formatting decisions (thousand separators, decimals)
   - date display changes that could confuse month filtering

---

## Key Project Resources
- **Domain Types:** `src/types/database.ts`
- **Transaction generation:** `src/features/transactions/buildTransactionInserts.ts`
- **Recurrence logic:** `src/lib/recurrence.ts`
- **Formatting:** `src/lib/format.ts`
- **Auth context:** `src/contexts/AuthProvider.tsx`
- **App routing:** `src/App.tsx`

If the repo contains additional docs (e.g., `README.md`, `CONTRIBUTING.md`, `AGENTS.md`), link them here once available.

---

## Documentation Touchpoints (what to update when reviewing)
Update or request updates when PR introduces new behavior:
- Recurrence semantics (inclusive end date? installment rounding?) → add notes near `src/lib/recurrence.ts`
- Transaction status rules → document near `defaultStatus` and status hook
- New environment requirements → `src/vite-env.d.ts` and related docs
- Any new domain field → `src/types/database.ts` plus usage sites

---

## Collaboration Checklist (review execution)
1. Confirm the PR’s intent (what user-visible outcome is expected).
2. Identify risk category (transactions/recurrence/auth/types = higher scrutiny).
3. Review diffs by layer order:
   1) types → 2) lib → 3) features → 4) hooks → 5) pages/components
4. Ask for a minimal test plan in the PR:
   - “Create expense with 3 installments starting on X”
   - “Mark installment 2 as paid, verify dashboard updates”
   - “Switch month view and confirm totals”
5. Leave review comments tagged by severity: **BLOCKER / SHOULD / NIT**.
6. Ensure follow-up issues are created for non-blocking tech debt if needed.

---

## Hand-off Notes (what to include after finishing a review)
- Summary of key risks evaluated (e.g., “recurrence boundary logic”, “family scoping”).
- List of required changes (blocking) and why.
- Suggested manual verification steps (exact flows/pages).
- Any assumptions made (e.g., how `monthValue` is interpreted, whether dates are UTC).
- Recommended future improvements (tests for recurrence/month-end cases, stricter typing, etc.).
