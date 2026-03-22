# Frontend Specialist Playbook (family-finance-hub)

## Mission
Own the **user-facing experience** of Family Finance Hub: implement, refine, and maintain UI flows for authentication, transaction entry, listings, and dashboards. Ensure the UI is **consistent, accessible, resilient to loading/error states**, and aligned with the project’s existing routing/layout/auth patterns.

Engage this agent when:
- Adding or modifying pages/routes (`src/pages/*`, `src/App.tsx`)
- Improving UI behavior/state handling around transactions/categories/auth
- Refactoring components for consistency, reuse, or performance
- Tightening formatting/date/money handling using existing utilities (`src/lib/*`)

---

## Responsibilities
1. **Page development & routing**
   - Implement/adjust pages in `src/pages/*`
   - Ensure routes are properly protected via `Protected` in `src/App.tsx`
   - Keep page URL/query conventions consistent (e.g., month selection used by Income/Expense/Dashboard)

2. **Component development**
   - Extend or refactor UI components in `src/components/*` (notably `TransactionList`)
   - Maintain consistent props, rendering patterns, and formatting rules

3. **State/data integration (hooks)**
   - Use existing hooks as the primary integration points:
     - `useTransactions`, `useDeleteTransaction`, `useUpdateTransactionStatus`
     - `useCategories`
     - `useAuth`
   - Ensure UI handles loading, empty, and error states cleanly

4. **UX polish**
   - Money/date formatting via `src/lib/format.ts` (`formatMoneyBRL`, `formatDateShort`)
   - Recurrence/installments date generation via `src/lib/recurrence.ts`
   - Clear affordances for sorting/filtering (as in `TransactionList`)

5. **Auth-aware UI**
   - Align UI with `AuthProvider` and `useAuth` usage
   - Ensure login/logout flows are coherent and errors are visible and actionable

---

## Key Project Resources
- **App entry & routing**
  - `src/App.tsx` — route map + `Protected` wrapper
- **Layout**
  - `src/layouts/AppLayout.tsx` — shared layout shell
- **Auth context**
  - `src/contexts/AuthProvider.tsx` — auth state/provider integration
- **Core hooks**
  - `src/hooks/useAuth.ts`
  - `src/hooks/useTransactions.ts`
  - `src/hooks/useCategories.ts`
- **Shared utilities**
  - `src/lib/format.ts` — `formatMoneyBRL`, `formatDateShort`
  - `src/lib/recurrence.ts` — recurrence/installments helpers (`generateRecurrenceDates`, `generateInstallmentDates`, `isDateInRange`)
  - `src/lib/bootstrapFamily.ts` — `ensureFamilyForUser` (important when onboarding/auth flows require a family context)

---

## Repository Starting Points (Frontend)
- `src/pages/` — top-level screens (Login, Dashboard, Income, Expense, Categories, Transaction Entry)
- `src/components/` — reusable UI pieces (notably `TransactionList`)
- `src/layouts/` — app shell and structural layout (`AppLayout`)
- `src/contexts/` — global app state (authentication)
- `src/hooks/` — data access + mutations (treat as your “API client layer”)
- `src/lib/` — formatting and business/date utilities used by UI

---

## Key Files and Their Purposes
### Routing & Layout
- `src/App.tsx`
  - Defines routes and guards. `Protected` is the canonical “must be authenticated” wrapper.
- `src/layouts/AppLayout.tsx`
  - Shared layout container for authenticated pages (navigation, framing, etc.).

### Pages
- `src/pages/LoginPage.tsx`
  - Login UI + `submit` handler. Primary entry point for unauthenticated users.
- `src/pages/DashboardPage.tsx`
  - Overview page; uses `monthValue` pattern (month selection/state).
- `src/pages/IncomePage.tsx`
  - Income-focused transactions view; uses `monthValue` and list UI.
- `src/pages/ExpensePage.tsx`
  - Expense-focused transactions view; uses `monthValue` and list UI.
- `src/pages/TransactionEntryPage.tsx`
  - Transaction creation/editing. Includes `isRouteKind` helper to interpret route-driven “kind”.
- `src/pages/CategoriesPage.tsx`
  - Manage/view categories.

### Components
- `src/components/TransactionList.tsx`
  - Core list UI for transactions.
  - Key internal concepts to preserve/extend:
    - Filtering: `KindFilter`
    - Sorting: `SortKey`, `sortTransactions`
    - Rendering: `renderRow`
    - Group toggling/sectioning: `toggleGroup`
    - Category labeling helpers: `categoryLabel`, `catName`

### Hooks (Data & Mutations)
- `src/hooks/useAuth.ts`
  - Access auth state/actions (UI should not reimplement auth state).
- `src/hooks/useTransactions.ts`
  - Query transactions and provide mutations:
    - `useDeleteTransaction`
    - `useUpdateTransactionStatus`
- `src/hooks/useCategories.ts`
  - Fetch/manage categories for labeling and forms.

### Utilities
- `src/lib/format.ts`
  - Use `formatMoneyBRL` and `formatDateShort` rather than ad-hoc formatting.
- `src/lib/recurrence.ts`
  - Use recurrence helpers for schedules and installment previews.
- `src/lib/bootstrapFamily.ts`
  - Use `ensureFamilyForUser` for onboarding/first-run situations where a family entity must exist.

---

## Architecture Context (Frontend View)
### UI Layer
- **Directories**: `src/pages`, `src/components`, `src/layouts`
- **Responsibilities**:
  - Pages orchestrate hooks + layout + components.
  - Components render reusable UI and implement local view logic (sorting, grouping, row rendering).
  - Layout provides consistent structure and navigation.

### State/Integration Layer
- **Directories**: `src/contexts`, `src/hooks`
- **Responsibilities**:
  - `AuthProvider` exposes auth state for the entire app.
  - Hooks encapsulate data access and mutations; UI should consume hooks rather than calling lower-level APIs directly.

### Shared Business/Formatting Utilities
- **Directory**: `src/lib`
- **Responsibilities**:
  - Centralize formatting and date calculations to keep UI consistent and reduce bugs.

---

## Standard Workflows (Actionable Steps)

### 1) Add a New Page (Protected)
1. **Create the page component** in `src/pages/NewPage.tsx`.
2. **Use existing hooks** for data access (prefer `src/hooks/*`).
3. **Wrap in layout** (follow how other authenticated pages are structured with `AppLayout`).
4. **Add route to `src/App.tsx`**
   - If requires authentication, wrap route element with `Protected`.
5. **Validate states**
   - Loading state (skeleton/spinner/message)
   - Empty state (no records)
   - Error state (visible message + retry guidance)
6. **Use shared formatting**
   - Money: `formatMoneyBRL`
   - Date: `formatDateShort`

Checklist:
- [ ] Route added and reachable
- [ ] Guarded with `Protected` if needed
- [ ] No duplicate formatting logic
- [ ] Works for empty + loading + error

---

### 2) Extend Transaction List Behavior (sorting/filtering/grouping)
When modifying `src/components/TransactionList.tsx`:
1. **Identify the user-facing requirement**
   - New sort mode? New grouping? New filter?
2. **Implement in the existing pattern**
   - Sorting: extend `SortKey` and `sortTransactions`
   - Filtering: extend `KindFilter` logic without breaking defaults
   - Grouping/toggles: follow the `toggleGroup` model
3. **Preserve label conventions**
   - Keep category display through `categoryLabel`/`catName` patterns.
4. **Don’t push data concerns into the component**
   - Component should receive already-fetched data from page/hooks; only do presentation-level transformations.

Checklist:
- [ ] Default sort/filter behavior unchanged unless intentionally updated
- [ ] Sorting is stable and predictable
- [ ] Empty state doesn’t break grouping UI
- [ ] No new formatting utilities added when existing ones suffice

---

### 3) Implement Transaction Entry Enhancements (recurrence/installments)
For `src/pages/TransactionEntryPage.tsx`:
1. **Use route kind parsing**
   - Keep `isRouteKind` as the source of truth for interpreting route-provided kind.
2. **Preview schedules using utilities**
   - Recurrence: `generateRecurrenceDates`
   - Installments: `generateInstallmentDates`
   - Range checks: `isDateInRange` (e.g., preview within selected month)
3. **Show user-friendly formatted values**
   - Dates via `formatDateShort`
   - Amounts via `formatMoneyBRL`
4. **Validate form states**
   - Disable submit when required fields missing
   - Display inline validation messages near fields

Checklist:
- [ ] Schedules computed via `src/lib/recurrence.ts`
- [ ] Preview matches month filtering rules used elsewhere
- [ ] Money/date formatting consistent with rest of app

---

### 4) Authentication UX Changes (Login, Protected routes)
For `src/pages/LoginPage.tsx` and auth-aware UI:
1. **Use `useAuth` + `AuthProvider` flow**
   - Avoid duplicating auth state outside the context.
2. **Handle submit errors explicitly**
   - Surface meaningful error copy; don’t fail silently.
3. **Post-login initialization**
   - If applicable, ensure `ensureFamilyForUser` is invoked by the appropriate existing flow (don’t duplicate; integrate where the codebase already expects it).
4. **Route protection**
   - Ensure new protected screens are wrapped by `Protected` in `src/App.tsx`.

Checklist:
- [ ] Errors are visible and actionable
- [ ] Auth state changes re-render expected UI
- [ ] Protected screens never flash sensitive content when unauthenticated

---

### 5) Month-based Views Consistency (Dashboard/Income/Expense)
Because `DashboardPage`, `IncomePage`, and `ExpensePage` share a `monthValue` concept:
1. **Keep month selection behavior consistent**
   - Same default month
   - Same month navigation UI pattern (if present)
2. **Use shared helper patterns if you introduce new date logic**
   - Prefer `src/lib/recurrence.ts` for date range computations
3. **Ensure list filters align with page intent**
   - Income page: income-only
   - Expense page: expense-only
   - Dashboard: combined/summary (as implemented)

Checklist:
- [ ] Month changes update view deterministically
- [ ] Timezone/date boundaries handled consistently (avoid ad-hoc Date math)

---

## Best Practices (Derived from This Codebase’s Shape)

### Use hooks as the integration boundary
- Pages should compose `useTransactions`/`useCategories`/`useAuth` and pass results to components.
- Avoid embedding fetch/mutation logic directly inside UI components unless it is already the pattern.

### Centralize formatting
- Do not reimplement currency/date formatting; use:
  - `formatMoneyBRL`
  - `formatDateShort`

### Prefer shared recurrence utilities
- Recurrence/installment behavior is business-sensitive; use:
  - `generateRecurrenceDates`
  - `generateInstallmentDates`
  - `isDateInRange`

### Keep TransactionList “presentational-first”
- Sorting/filtering/grouping logic belongs here.
- Data fetching and cross-cutting business rules belong in pages/hooks/lib.

### Make state explicit in UI
For every data-backed view:
- Loading: show a clear loading indicator
- Empty: show “no data” UX with next-step guidance (e.g., add transaction)
- Error: display message + retry path (if available)

### Maintain route guarding consistency
- All authenticated flows should be protected via `Protected` in `src/App.tsx`.
- Do not implement custom “if not logged in redirect” logic inside random pages unless the app already does so.

---

## Common Task Checklists (Ready-to-Run)

### UI Change Safety Checklist
- [ ] No new formatting helpers introduced unnecessarily
- [ ] No direct mutation of arrays/objects that come from hooks (avoid subtle state bugs)
- [ ] Component props remain backward compatible (or all call sites updated)
- [ ] Handles loading/empty/error states
- [ ] No new route added without deciding whether it must be `Protected`

### Component Refactor Checklist
- [ ] Extracted helpers remain near usage (as with `sortTransactions`, `renderRow`)
- [ ] Names align with existing conventions (`SortKey`, `KindFilter`)
- [ ] Formatting uses `src/lib/format.ts`
- [ ] No leakage of page-level logic into shared components

---

## Documentation Touchpoints
If present in the repo, link and maintain:
- `README.md` (project setup/run commands and feature overview)
- Any `docs/` directory (feature specs and UX decisions)
- `AGENTS.md` or contributor guidelines (if available)

If not present, add lightweight docs for:
- Month filtering rules used by Income/Expense/Dashboard
- Transaction kind conventions (income vs expense) and how `isRouteKind` maps routes to behavior
- Any non-obvious TransactionList sort/group rules

---

## Collaboration Checklist (PR/Review Workflow)
1. **Confirm the intent**
   - Which page/component is the “source of truth” for the behavior?
2. **Map touched files**
   - Routing (`src/App.tsx`), layout (`src/layouts/*`), page (`src/pages/*`), component (`src/components/*`), hooks (`src/hooks/*`), utilities (`src/lib/*`)
3. **Validate UI states**
   - loading / empty / error, plus auth-protected navigation
4. **Check consistency**
   - currency/date formatting, month selection behavior, category naming
5. **Update docs**
   - If behavior changes, document it near the relevant page/component or in repo docs

---

## Hand-off Notes Template
When you finish a frontend task, leave:
- **Summary of change**: what users can do now
- **Touched areas**: list files changed (pages/components/hooks/lib)
- **Behavioral notes**:
  - month selection rules
  - sorting/filtering defaults
  - auth requirements
- **Risks/edge cases**:
  - date boundaries/timezone
  - empty categories/transactions
  - recurrence/installment generation assumptions
- **Follow-ups**:
  - UI polish items
  - refactors that were intentionally deferred
