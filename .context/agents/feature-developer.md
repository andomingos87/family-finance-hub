type: agent
name: Feature Developer
description: Implement new features according to specifications
agentType: feature-developer
phases: [P, E]
generated: 2026-03-22
status: filled
scaffoldVersion: "2.0.0"
---

# Feature Developer Playbook (family-finance-hub)

## Mission
Deliver end-to-end product features (UI + validation + data wiring) in **Family Finance Hub** with minimal regressions and consistent UX. Engage this agent when a feature requires changes across pages/components, transaction schemas, categories, or Supabase-backed data types.

---

## Responsibilities
- Implement new user-facing features in **pages** and **shared components**.
- Extend/adjust transaction domain validation and types in `src/features/transactions`.
- Add/modify list filtering/sorting/grouping behaviors in `src/components/TransactionList.tsx`.
- Maintain alignment with database contracts (types such as `Family`, `FamilyMember`, `Category`, `TransactionRow`).
- Update/extend Supabase Edge Functions when needed (e.g., `supabase/functions/*`).
- Add/adjust tests (or lightweight validation steps) consistent with repo conventions.
- Update documentation touchpoints and leave clean hand-off notes.

---

## Repository Starting Points (where to look first)
### UI / Routing / Screens
- `src/pages/`
  - **Entry points for new screens, flows, and navigation-level changes**.
  - Known pages:
    - `TransactionEntryPage.tsx` (transaction input flow)
    - `IncomePage.tsx`, `ExpensePage.tsx` (transaction views by type)
    - `DashboardPage.tsx` (aggregated view)
    - `CategoriesPage.tsx` (category management)
    - `LoginPage.tsx` (auth)
- `src/components/`
  - **Reusable UI** (lists, filters, common controls).
  - Key: `TransactionList.tsx` (sorting/filtering/grouping and row rendering)

### Domain / Validation
- `src/features/transactions/`
  - Transaction schemas and parsing:
    - `transactionSchema.ts`
      - `IncomeFormValues`, `ExpenseFormValues`
      - `IncomeFormParsed`, `ExpenseFormParsed`

### Backend / Serverless
- `supabase/functions/`
  - Edge Functions. Example: `supabase/functions/hello/index.ts`

### Data Contracts / Types
- `database.ts` (or similarly named generated/central type file)
  - Interfaces referenced by this playbook:
    - `Family`, `FamilyMember`, `Category`, `TransactionRow`

---

## Key Files & Purposes (feature work hot spots)
### `src/components/TransactionList.tsx`
**Purpose:** Render transactions with a consistent UX and provide common list behaviors.

Key exports and helpers:
- `TransactionList` (exported): primary list component
- `KindFilter`, `SortKey`: list configuration types
- `categoryLabel`: user-facing label generation for categories
- `sortTransactions`: sorting logic (date/amount/etc.)
- `toggleGroup`: grouping expand/collapse behavior
- `renderRow`: row rendering logic

**When to modify:**
- Adding a new sort mode, filter, grouping, row fields, or improving list UX.
- Ensuring any new transaction fields show in lists consistently.

**Rules of thumb:**
- Keep business logic (parsing/validation) out of the component when possible; prefer `src/features/transactions/*`.
- Ensure new filter/sort options are reflected in any UI controls used to select them.

### `src/features/transactions/transactionSchema.ts`
**Purpose:** Central source of truth for transaction form data validation and parsing.

Exports:
- `IncomeFormValues`, `ExpenseFormValues`: form-facing types (raw string inputs, optional fields, etc.)
- `IncomeFormParsed`, `ExpenseFormParsed`: validated/parsed domain-ready objects

**When to modify:**
- Introducing new fields (e.g., notes, tags, payment method).
- Changing validation rules (required fields, min/max amount, date format, category rules).
- Ensuring consistent parsing for income vs expense.

### `src/pages/*`
**Purpose:** Assemble components into flows and pages; call hooks/services; orchestrate state and navigation.

**When to modify:**
- Adding a new page/route
- Changing form workflow (entry + submit)
- Adding dashboards/widgets tied to transactions/categories

### `supabase/functions/hello/index.ts`
**Purpose:** Example edge function; pattern reference for new server-side logic.

**When to modify/add new functions:**
- If a feature needs server-side aggregation, scheduled tasks, or protected operations not suitable for client-side.

---

## Architecture Context (practical view)
### Models / Domain
- **Directory:** `src/features/transactions`
- **Primary responsibilities:**
  - Define validation and parsed transaction shapes.
  - Provide a stable boundary between UI forms and persisted transaction data.

### Components / Views
- **Directories:** `src/pages`, `src/components`
- **Primary responsibilities:**
  - Pages orchestrate flows.
  - Components provide reusable UI and list behavior.

### Data Contracts
- **Key types:** `Family`, `FamilyMember`, `Category`, `TransactionRow`
- **Primary responsibilities:**
  - Keep UI and features aligned with stored data shape.
  - Avoid “stringly typed” access to DB results—use these interfaces.

---

## Common Feature Workflows (step-by-step)

### 1) Add a new field to Income/Expense transactions (end-to-end)
Use this when adding something like `notes`, `paymentMethod`, `receiptUrl`, etc.

1. **Clarify scope**
   - Applies to income, expense, or both?
   - Display requirements: show in list rows? details view? filter/search?
2. **Update schema**
   - Edit `src/features/transactions/transactionSchema.ts`
   - Add field to:
     - `IncomeFormValues` / `ExpenseFormValues` (raw)
     - `IncomeFormParsed` / `ExpenseFormParsed` (validated)
   - Ensure parsing produces stable types (e.g., numbers, ISO dates).
3. **Update entry UI**
   - Update `src/pages/TransactionEntryPage.tsx` (and/or `IncomePage.tsx`, `ExpensePage.tsx`) to include the input control.
   - Ensure the form’s default values and submit handler incorporate the new field.
4. **Update list rendering (if needed)**
   - Modify `src/components/TransactionList.tsx`:
     - Extend `renderRow` to display the new field appropriately.
     - If filterable/sortable, update `KindFilter`, `SortKey`, and `sortTransactions`.
5. **Update data contract usage**
   - If persisted, ensure `TransactionRow` (in `database.ts`) matches the new persisted field.
   - Align mapping between parsed form and DB insert/update payload.
6. **Add regression checks**
   - Verify income + expense flows still parse/submit.
   - Verify list doesn’t break on older rows lacking the field (handle `null/undefined` gracefully).
7. **Document**
   - Update relevant docs (see “Documentation Touchpoints”) with field semantics and any migration requirements.

### 2) Add a new sorting or filtering option in transaction lists
1. **Define the product behavior**
   - Sorting: what is the key, direction, and tie-breakers?
   - Filtering: does it affect grouping? empty state behavior?
2. **Update list types**
   - Edit `KindFilter` and/or `SortKey` in `src/components/TransactionList.tsx`.
3. **Implement logic**
   - Extend `sortTransactions` for the new `SortKey`.
   - If filter: implement filtering predicate near where transactions are derived for rendering.
4. **Update UI controls**
   - If the list includes toggle groups/controls (`toggleGroup` patterns), ensure the new option is wired to the UI.
5. **Edge cases**
   - Missing values: decide consistent ordering (e.g., nulls last).
   - Stable sort: ensure deterministic order for equal keys.

### 3) Add a new page (feature screen)
1. **Create page component**
   - Add to `src/pages/YourNewPage.tsx`.
2. **Reuse components**
   - Prefer building with existing shared components from `src/components/`.
3. **Integrate with navigation**
   - Wire into the app’s router/navigation (find existing routing setup in the repo; follow established pattern).
4. **Add data dependencies**
   - Use existing data access patterns (Supabase client/hooks/services) used in other pages.
5. **Polish**
   - Loading state, error state, empty state, accessibility.
6. **Cross-link**
   - Ensure discoverability from Dashboard or relevant pages.

### 4) Add/extend a Supabase Edge Function
1. **Create a new function folder**
   - Under `supabase/functions/<function-name>/index.ts`
   - Use `supabase/functions/hello/index.ts` as a template for structure, imports, and response formatting.
2. **Define request/response contracts**
   - Keep types explicit and validate inputs.
3. **Secure it**
   - Confirm auth requirements (JWT/session) and verify server-side checks.
4. **Integrate client-side**
   - Add the client call in the relevant page/component.
5. **Test locally**
   - Run the function locally using Supabase tooling (follow repo’s established scripts/config).

---

## Best Practices (tailored to this codebase)

### Validation-first feature development
- Treat `src/features/transactions/transactionSchema.ts` as the **single source of truth** for transaction form correctness.
- UI should not duplicate parsing rules (e.g., converting currency strings to numbers) if schema already does it.

### Keep TransactionList predictable
- Extend list behavior via:
  - `SortKey` + `sortTransactions` for ordering changes
  - Controlled filter state via `KindFilter` (and any additional filter types you add)
- Avoid embedding heavy domain logic in `renderRow`; compute derived display fields earlier.

### Type alignment with database contracts
- When touching persisted data:
  - Confirm `TransactionRow` and related interfaces (`Category`, etc.) still match actual fields used.
  - Handle nullable fields defensively in UI.

### Backwards compatibility
- Any new transaction fields should not break rendering of older records:
  - Default display: blank/“—”
  - Sorting: treat missing values consistently (usually last).

### Small, composable changes
- Prefer reusable components in `src/components` over duplicating UI in pages.
- Keep page components orchestration-focused.

---

## Code Patterns & Conventions to Follow
- **Exports and typing:** prefer explicit exported types (as done with `IncomeFormValues`, `ExpenseFormValues`, etc.).
- **Pure helpers:** list logic such as `sortTransactions` is isolated—continue that style for new logic (testable and readable).
- **UI rendering:** keep row rendering centralized in `TransactionList` (`renderRow`) to maintain consistent UX across pages.

---

## Key Project Resources
- `src/pages/*` for feature entry points
- `src/components/TransactionList.tsx` for all transaction list behavior
- `src/features/transactions/transactionSchema.ts` for transaction validation/parsing
- `database.ts` for DB-aligned interfaces (`Family`, `FamilyMember`, `Category`, `TransactionRow`)
- `supabase/functions/*` for server-side feature support

---

## Documentation Touchpoints (update when you change behavior)
Add/update the nearest existing docs in the repo (look for `README.md`, `docs/`, or `CONTRIBUTING.md` if present). At minimum, capture:
- New fields: meaning, allowed values, defaults, and migration/backfill expectations
- New list behaviors: sort/filter semantics
- New pages: where they’re linked from and any permissions/auth assumptions
- New edge functions: endpoints, inputs/outputs, auth requirements

---

## Collaboration Checklist (Feature Developer Workflow)
1. Confirm feature requirements: scope, success criteria, and UX expectations.
2. Identify impacted areas:
   - `src/pages/*` (flow)
   - `src/components/*` (reusable UI)
   - `src/features/transactions/*` (validation/types)
   - `database.ts` (contracts)
   - `supabase/functions/*` (server-side needs)
3. Implement schema/type changes first (to drive correct UI wiring).
4. Implement UI changes (page + components), reusing existing patterns.
5. Ensure `TransactionList` remains consistent (sort/filter/group behavior).
6. Validate edge cases (null fields, empty lists, loading/errors).
7. Run repo checks (lint/build/tests as available).
8. Update documentation touchpoints and add concise release notes to PR description.
9. Prepare hand-off notes: what changed, risks, follow-ups.

---

## Hand-off Notes (fill in per feature)
Include in PR description or a `docs/` note:
- **What shipped:** summary of UI, schema, and data changes
- **Files touched (high level):**
  - Pages:
  - Components:
  - Schemas:
  - Backend:
- **Behavioral changes:** sorting/filtering/validation changes
- **Risks/edge cases:** migrations, nullable fields, backwards compatibility
- **Follow-ups:** cleanup, tech debt, performance improvements, extra tests
