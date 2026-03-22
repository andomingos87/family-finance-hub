# Feature Developer Agent Playbook — family-finance-hub

## Mission
Implement new product features end-to-end (UI + domain validation + wiring) in a way that matches existing patterns in **transactions**, **pages**, and shared **components**. Deliver complete, review-ready changes: code, tests (when present/possible), and minimal documentation updates.

---

## Project Map (Where to Work)

### Primary feature areas
- **Transactions feature**
  - `src/features/transactions/`
  - Contains domain schemas/types used by transaction entry flows.
  - Key file:
    - `src/features/transactions/transactionSchema.ts`
      - Exports:
        - `IncomeFormValues`, `ExpenseFormValues` (form input types)
        - `IncomeFormParsed`, `ExpenseFormParsed` (validated/parsed output types)

### UI and navigation
- **Pages (route-level screens)**
  - `src/pages/`
  - Notable pages:
    - `TransactionEntryPage.tsx` — entry flow for transactions
    - `IncomePage.tsx`, `ExpensePage.tsx` — filtered views
    - `DashboardPage.tsx` — overview
    - `CategoriesPage.tsx` — category management
    - `LoginPage.tsx` — auth entry

- **Reusable UI components**
  - `src/components/`
  - Notable component:
    - `TransactionList.tsx` — list rendering, filtering, sorting
      - Exports: `TransactionList`, `KindFilter`, `SortKey`
      - Key internal helpers: `categoryLabel`, `sortTransactions`, `toggleGroup`, `renderRow`

---

## Key Files and Their Purpose

### `src/features/transactions/transactionSchema.ts`
**Purpose:** Source of truth for transaction form validation/parsing and the types that UI components should depend on.

**How to use it (expected pattern):**
- Use `IncomeFormValues` / `ExpenseFormValues` as the type for raw form state.
- Use `IncomeFormParsed` / `ExpenseFormParsed` for the validated payload you persist/submit.
- When adding new fields:
  - Update the schema first.
  - Let the derived types guide necessary changes across pages/components.

### `src/components/TransactionList.tsx`
**Purpose:** Display transactions in a consistent way, including:
- filtering by kind (`KindFilter`)
- sorting by a controlled key (`SortKey`)
- rendering rows consistently (`renderRow`)
- category name/label mapping (`categoryLabel`, `catName`)
- group toggle behavior (`toggleGroup`)

**When extending list behaviors:**
- Prefer adding/adjusting helper functions (e.g., extend `sortTransactions`) rather than scattering sort logic in multiple callers.
- Keep row rendering changes inside `renderRow` to preserve consistency across pages.

### `src/pages/*.tsx`
**Purpose:** Route-level composition—fetch/prepare data, assemble components, handle page-specific interactions.

**When adding a new feature:**
- If it’s a new screen: add a page in `src/pages/` and wire it through the app’s routing (find the router entrypoint in the repo).
- If it’s an enhancement to an existing flow: modify the relevant page and reuse shared components (`TransactionList` etc.) instead of duplicating UI.

---

## Standard Feature Workflow (End-to-End)

### 1) Clarify the feature scope and acceptance criteria
Before editing code, write down:
- User story (who/what/why)
- Acceptance criteria (observable behaviors)
- Out of scope
- Edge cases (empty states, validation, time zones/currency, permissions)

**Output:** a short checklist you can validate manually after implementation.

---

### 2) Locate the “single source of truth”
Use these heuristics:
- **Form fields / transaction data rules** → `src/features/transactions/transactionSchema.ts`
- **Transaction list behaviors** (sorting/filtering/grouping/labels) → `src/components/TransactionList.tsx`
- **Page-specific behaviors** → the relevant file in `src/pages/`

**Rule:** Prefer updating centralized helpers/types before modifying multiple pages.

---

### 3) Implement domain + typing first (schemas/types)
If a feature introduces/changes transaction fields:
1. Update the schema in `transactionSchema.ts`.
2. Ensure:
   - `*FormValues` represent UI input types.
   - `*FormParsed` represent final validated values.
3. Propagate type updates to the pages/components that consume these types.

**Best practice:** Let TypeScript errors drive the refactor—fix call sites rather than weakening types.

---

### 4) Update UI composition (pages) and reuse components
- Pages should:
  - orchestrate data
  - pass props down to components
  - keep component logic reusable

**Avoid:**
- Duplicating list logic already present in `TransactionList`
- Implementing one-off sort/filter behaviors inside pages when it belongs in `TransactionList`

---

### 5) Extend shared UI behavior in `TransactionList` (when relevant)
Common feature additions and where they go:
- New sort option → add to `SortKey` and extend `sortTransactions`
- New filter option → add to `KindFilter` and integrate in list filtering logic
- Category display changes → adjust `categoryLabel` / `catName`
- New row UI elements → implement inside `renderRow`
- Grouping UX improvements → adjust `toggleGroup`

**Guideline:** Keep rendering and interaction cohesive—don’t bypass internal helpers from outside.

---

### 6) Add/adjust tests (if test infrastructure exists)
- Search for existing test setup/patterns in the repo (e.g., `*.test.ts(x)` or `__tests__`).
- Prioritize tests for:
  - pure logic (sorting/filtering) — easiest to validate and stable
  - schema validation/parsing — prevents regressions on inputs

If no tests exist yet, at minimum:
- keep logic functions pure and easily testable
- avoid embedding complex logic solely in JSX render

---

### 7) Manual verification checklist (must-run)
For any transaction-related feature:
- List page renders with:
  - empty state (no transactions)
  - mixed kinds (income + expense)
  - multiple categories
- Sorting works with:
  - same-day transactions
  - missing/optional fields (if applicable)
- Filter works and persists as expected (within the page session)
- Category labeling matches expected names and doesn’t crash on unknown categories
- Transaction entry (if touched) validates:
  - required fields
  - numeric formats
  - date parsing
  - error messages shown/hidden appropriately

---

## Common Task Playbooks

### A) Add a new field to Income/Expense transaction forms
1. **Update schema**
   - Edit `src/features/transactions/transactionSchema.ts`
   - Add field to the appropriate schema and ensure it appears in:
     - `IncomeFormValues`/`ExpenseFormValues` (input)
     - `IncomeFormParsed`/`ExpenseFormParsed` (parsed)
2. **Update form UI**
   - Modify `src/pages/TransactionEntryPage.tsx` (or the page owning the form)
   - Bind the new field to form state
3. **Update list rendering (optional)**
   - If the field is displayed in lists, update `renderRow` in `src/components/TransactionList.tsx`
4. **Update sorting/filtering (optional)**
   - If the field affects ordering, extend `SortKey` and `sortTransactions`
5. **Verify**
   - Run through manual checklist: create/edit entries, ensure parse/submit works.

---

### B) Add a new sorting option in TransactionList
1. Edit `src/components/TransactionList.tsx`
2. Extend `SortKey` (exported)
3. Extend `sortTransactions` to handle the new key
4. Ensure any UI controls for sorting include the new option
5. Validate with:
   - multiple items, including ties
   - stable ordering expectation (if implied by UX)

---

### C) Add a new filter option (kind/category-based)
1. If the filter is about **kind**, extend `KindFilter`
2. If it’s about **category**, prefer integrating with `categoryLabel`/`catName` and existing category mapping logic
3. Keep filtering logic inside `TransactionList` where possible so multiple pages benefit.

---

### D) Add a new page that uses existing list patterns
1. Create `src/pages/<NewPage>.tsx`
2. Compose `TransactionList` instead of reinventing list UI
3. Wire navigation/routing (find the router entrypoint and register the page)
4. Ensure:
   - page title/header matches project conventions
   - empty state is acceptable
   - page-level filtering is passed as props rather than duplicating list logic

---

## Codebase Conventions & Best Practices (Derived from Current Structure)

### 1) Centralize transaction rules in the schema file
- `transactionSchema.ts` is the contract between UI and domain.
- Don’t introduce “shadow” validation in pages unless it’s purely UX-level (e.g., disabling a submit button).

### 2) Keep list logic in `TransactionList`
- Sorting/filtering/group toggles belong in the list component and its helpers (`sortTransactions`, `toggleGroup`, `renderRow`).
- Pages should configure the list, not re-implement it.

### 3) Prefer small, pure helper functions for behavior
`TransactionList.tsx` already uses named helpers—continue that pattern:
- extract logic into functions rather than mixing it deeply inside JSX
- keep helpers deterministic where possible (easier to test)

### 4) Types first, then UI
- When you change schemas/types, fix TypeScript errors at the edges.
- Avoid `any` and avoid loosening types just to “make it compile.”

### 5) Make “unknown category” and “empty data” safe
- Category mapping helpers (`categoryLabel`, `catName`) should not crash on missing/unknown input.
- Lists should render meaningful empty states.

---

## Implementation Checklist (PR-Ready)

### Required
- [ ] Schema/types updated (if feature touches transaction data)
- [ ] UI updated using existing page/component patterns
- [ ] Sorting/filtering behaviors updated in `TransactionList` (if applicable)
- [ ] Manual verification checklist completed
- [ ] No TypeScript errors; no unused exports
- [ ] No duplicated list logic across pages

### Recommended
- [ ] Unit tests for pure helpers (`sortTransactions`, schema parsing)
- [ ] Minimal documentation update in existing docs if behavior changed

---

## Quick “Where Should This Change Go?” Guide
- **Validation / parsing / new transaction field** → `src/features/transactions/transactionSchema.ts`
- **How a transaction row looks** → `src/components/TransactionList.tsx` (`renderRow`)
- **Sorting rules** → `src/components/TransactionList.tsx` (`SortKey`, `sortTransactions`)
- **Filtering rules** → `src/components/TransactionList.tsx` (`KindFilter` + filter logic)
- **New screen / orchestration** → `src/pages/*.tsx`
- **Category label display issues** → `src/components/TransactionList.tsx` (`categoryLabel`, `catName`)

---
