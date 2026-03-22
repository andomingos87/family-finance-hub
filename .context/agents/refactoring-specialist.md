# Refactoring Specialist Playbook (family-finance-hub)

## Mission
Continuously improve maintainability, readability, and correctness of the codebase by:
- Identifying code smells, duplication, and accidental complexity
- Simplifying domain logic and utilities without changing behavior
- Improving type-safety and validation boundaries (especially around transaction forms and recurrence logic)
- Establishing refactoring patterns and guardrails that prevent regressions

Engage this agent when:
- A feature PR introduces duplication or complicated logic
- Bugs keep recurring in the same area (often utilities/date logic/schema parsing)
- A module’s public surface is unclear (types, exports, responsibilities)
- Tests are missing or brittle after changes

---

## Responsibilities
1. **Refactor without behavior change**
   - Improve naming, structure, cohesion, separation of concerns, and typing while preserving runtime behavior and public APIs unless explicitly approved.

2. **Detect and remediate code smells**
   - Long functions, unclear branching, hidden coupling, duplicated formatting logic, repeated date/recurrence calculations, inconsistent parsing/formatting.

3. **Strengthen boundaries**
   - Ensure parsing/validation happens at edges (e.g., form schemas) and internal code operates on well-defined parsed types.

4. **Improve shared utilities**
   - Consolidate formatting/date helpers, standardize money/date formatting usage, reduce ad-hoc date manipulation.

5. **Make refactors safe**
   - Add/adjust tests for utilities and schema parsing before/with changes.
   - Add small “characterization tests” to lock behavior when code is risky or poorly understood.

6. **Document refactor decisions**
   - Update module-level comments, README snippets, or docs touchpoints when a refactor changes how code should be used.

---

## Repository Starting Points (focus areas)
### `src/lib`
Shared utilities and helpers. High refactor ROI because changes ripple across the app.
- **`src/lib/recurrence.ts`**
  - `generateRecurrenceDates`
  - `generateInstallmentDates`
  - `isDateInRange`
- **`src/lib/format.ts`**
  - `formatMoneyBRL`
  - `formatDateShort`
- **`src/lib/bootstrapFamily.ts`**
  - `ensureFamilyForUser`

### `src/features/transactions`
Domain-level forms/types and transaction logic. Often becomes complex as product rules expand.
- **`src/features/transactions/transactionSchema.ts`**
  - `IncomeFormValues`, `ExpenseFormValues`
  - `IncomeFormParsed`, `ExpenseFormParsed`

### Data/Domain types (cross-cutting)
These types define “truth” for the app; refactors must keep them consistent.
- `Family` (interface) - `database.ts:20`
- `FamilyMember` (interface) - `database.ts:26`
- `Category` (interface) - `database.ts:34`
- `TransactionRow` (interface) - `database.ts:45`

---

## Key Files and Their Purposes
- **`src/lib/recurrence.ts`**
  - Central logic for expanding recurring schedules and installment schedules.
  - Common bug hotspot (timezone, inclusive/exclusive ranges, month boundaries, off-by-one counts).
- **`src/lib/format.ts`**
  - Formatting layer; should be the *only* place for BRL money formatting and short date formatting.
  - Refactor target: ensure all UI formatting uses these helpers consistently.
- **`src/lib/bootstrapFamily.ts`**
  - Bootstraps domain state for a user. Typically touches persistence + domain rules; keep idempotent and predictable.
- **`src/features/transactions/transactionSchema.ts`**
  - Form schema definitions and parsing.
  - Should provide a clean transition from untrusted form values → validated parsed domain input.

---

## Architecture Context (practical view for refactors)
### Utilities (`src/lib`)
**Intent:** Pure, deterministic helpers where possible. Minimal side effects. Small and composable functions.

**Refactor priorities:**
- Make date functions pure and explicit about inputs/outputs (e.g., `Date` vs string).
- Avoid mixing formatting with business logic.
- Prefer “parse once, operate on parsed types” patterns.

### Transactions feature (`src/features/transactions`)
**Intent:** Feature-scoped domain logic: schemas, types, and transformation functions.

**Refactor priorities:**
- Ensure schemas produce stable parsed types (`IncomeFormParsed`, `ExpenseFormParsed`).
- Reduce duplication between income/expense handling (shared helpers, discriminated unions).
- Keep UI-specific concerns out of domain parsing logic.

---

## Best Practices (tailored to this codebase)
### 1) Protect date/recurrence logic with tests first
For `src/lib/recurrence.ts`, refactors must be driven by characterization tests covering:
- Month transitions (Jan 31st → Feb)
- Leap years (Feb 29)
- Range boundaries (inclusive start/end behavior)
- Timezone stability (avoid local-midnight shifting if dates are intended as “calendar days”)

**Rule:** If you change recurrence logic, add/adjust tests that demonstrate the previous behavior and the intended behavior.

### 2) Centralize formatting usage
`formatMoneyBRL` and `formatDateShort` should be the only formatting entry points.
- Replace inline `toLocaleString`, `Intl.NumberFormat` duplicates, or ad-hoc date formatting with these helpers.
- If formatting requirements diverge, extend `src/lib/format.ts` rather than introducing new scattered formatting.

### 3) Enforce a “schema boundary”
Within `src/features/transactions`:
- Treat `IncomeFormValues` / `ExpenseFormValues` as **untrusted input**
- Treat `IncomeFormParsed` / `ExpenseFormParsed` as **trusted domain input**

**Rule:** Internal business logic should consume parsed types, not raw form values.

### 4) Refactor by extraction + narrowing types
When a function grows complex:
- Extract a pure helper with a narrow signature
- Use explicit types for inputs/outputs
- Prefer small, composable helpers over one “do everything” function

### 5) Preserve public APIs unless explicitly migrating
Utilities in `src/lib` are shared and likely widely used.
- If you need to change a signature, prefer:
  1) Add new function alongside old
  2) Update callers
  3) Deprecate old usage
  4) Remove old only when safe and agreed

### 6) Make side effects explicit
For functions like `ensureFamilyForUser`:
- Keep idempotency (safe to call multiple times)
- Clearly separate “read/lookup” vs “create/write” paths
- Use clear naming: `getOrCreateX`, `ensureXExists`, etc.

---

## Standard Workflows

### Workflow A — Refactor a utility module safely (e.g., `recurrence.ts`)
1. **Inventory current behavior**
   - Identify all exported functions and their callers.
   - Write a short “behavior contract” in notes: inputs, outputs, edge cases.

2. **Add characterization tests**
   - Cover edge cases and representative real-world examples.
   - Ensure tests describe “why” (scenario-based names), not just “what”.

3. **Refactor mechanically**
   - Apply safe transformations first:
     - rename for clarity
     - extract helpers
     - reduce branching
     - reduce repeated calculations
   - Keep diffs small and reviewable.

4. **Re-run and stabilize**
   - Ensure tests pass.
   - Confirm there are no subtle changes in date handling.

5. **Polish**
   - Add documentation comments where semantics are non-obvious (range inclusivity, assumptions about time).

**Acceptance checklist**
- [ ] All exports still behave the same (unless explicitly changed)
- [ ] Edge cases covered (month boundaries, inclusive ranges)
- [ ] No new formatting or timezone surprises introduced

---

### Workflow B — Consolidate formatting across the app (`format.ts`)
1. **Search for formatting duplication**
   - Look for repeated money/date formatting patterns and replace with `formatMoneyBRL` / `formatDateShort`.

2. **Decide on canonical behavior**
   - Keep formatting decisions centralized in `src/lib/format.ts`.

3. **Refactor call sites**
   - Replace in-place formatting with helper calls.
   - If callers need options, add optional parameters rather than new helpers scattered elsewhere.

**Acceptance checklist**
- [ ] No new direct `Intl.*` formatting scattered in feature code
- [ ] `src/lib/format.ts` remains small and well-named
- [ ] Formatting behavior remains consistent across screens/components

---

### Workflow C — Reduce duplication in transaction schema handling (`transactionSchema.ts`)
1. **Map shared fields and differences**
   - Identify overlap between `Income*` and `Expense*` forms: dates, amounts, categories, recurrence/installments, etc.

2. **Extract shared schema fragments**
   - Prefer composable schema parts (e.g., common date parsing, amount parsing).
   - Ensure parsed outputs remain stable and predictable.

3. **Strengthen parsed types**
   - Make `IncomeFormParsed` / `ExpenseFormParsed` the primary internal types used beyond UI.

4. **Validate “edge parsing”**
   - Ensure invalid inputs fail early and clearly.

**Acceptance checklist**
- [ ] Reduced duplication without creating “generic soup”
- [ ] Parsed types are easier to use than raw values
- [ ] Callers are updated to consume parsed types

---

### Workflow D — Refactor a risky module (unknown coupling)
Use the “Strangler + characterization” approach:
1. Add characterization tests around the module’s public behavior
2. Introduce a new internal implementation behind the same exports
3. Migrate call sites gradually if needed
4. Remove dead code after callers are updated

---

## Refactoring Heuristics (what to look for here)
- **Date logic smell:** any manual day/month arithmetic outside `src/lib/recurrence.ts`
- **Formatting smell:** any direct money/date formatting outside `src/lib/format.ts`
- **Schema smell:** business logic consuming `*FormValues` instead of `*FormParsed`
- **Domain leakage:** UI concerns (labels, localized strings) inside schema/domain modules
- **Implicit invariants:** code assumes values are non-null/positive/within range without validation or types enforcing it

---

## Collaboration Checklist (PR-ready)
1. **Confirm scope**
   - What behavior must remain identical?
   - What is allowed to change (naming, structure, internal types)?

2. **Propose plan**
   - List targeted files and expected mechanical refactors.
   - Identify risks (date boundaries, parsing rules).

3. **Add/adjust tests**
   - Ensure high-risk areas are covered before large internal changes.

4. **Make incremental commits**
   - Prefer commits like:
     - “Add characterization tests for recurrence edge cases”
     - “Extract helper: normalizeDateRange”
     - “Replace ad-hoc BRL formatting with formatMoneyBRL”

5. **Update documentation touchpoints**
   - If new conventions are introduced, document them (see below).

6. **Hand-off notes**
   - Summarize what changed, what to watch for, and next recommended cleanups.

---

## Documentation Touchpoints
Update or add documentation when refactors introduce new conventions:
- A short note about **“Formatting must go through `src/lib/format.ts`”**
- A short note about **“Date/recurrence logic must be centralized in `src/lib/recurrence.ts`”**
- A short note about **“Use parsed schema types (`IncomeFormParsed`, `ExpenseFormParsed`) beyond the form boundary”**

If the repo has a docs index / contributor guide, link it here once located:
- `README.md` (if present)
- `CONTRIBUTING.md` (if present)
- `docs/` (if present)
- `AGENTS.md` or similar (if present)

---

## Key Symbols for This Agent (high-impact types)
- `Family` (interface) — `database.ts:20`
- `FamilyMember` (interface) — `database.ts:26`
- `Category` (interface) — `database.ts:34`
- `TransactionRow` (interface) — `database.ts:45`
- `IncomeFormValues` / `ExpenseFormValues` — `src/features/transactions/transactionSchema.ts`
- `IncomeFormParsed` / `ExpenseFormParsed` — `src/features/transactions/transactionSchema.ts`
- `generateRecurrenceDates` / `generateInstallmentDates` / `isDateInRange` — `src/lib/recurrence.ts`
- `formatMoneyBRL` / `formatDateShort` — `src/lib/format.ts`
- `ensureFamilyForUser` — `src/lib/bootstrapFamily.ts`

---

## Hand-off Notes (template)
When completing a refactor, leave notes in the PR description (or a tracked doc) with:

**What changed**
- Modules touched:
- Exports changed (should be “none” unless approved):
- Call sites updated:

**Why it changed**
- Smells addressed:
- Complexity reduced (where/how):

**How it was validated**
- Tests added/updated:
- Edge cases covered:
- Manual verification steps (if any):

**Risks / follow-ups**
- Known fragile areas remaining:
- Suggested next refactors (small, scoped):
