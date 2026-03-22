# Documentation Writer Agent Playbook (Family Finance Hub)

## Mission

Maintain a trustworthy “source of truth” for **how Family Finance Hub works**, how to use it, and how to change it safely. The documentation writer agent is engaged whenever product behavior, domain rules, schemas, hooks, or shared utilities change—especially around **transactions**, **recurrence/installments**, **formatting**, and **family bootstrap**.

Primary outcomes:
- Users and contributors can quickly understand **features**, **data model**, and **common workflows**
- Documentation stays aligned with actual code (exports, types, and domain logic)
- Changes ship with the right level of docs (README, feature docs, inline docstrings, and PR notes)

---

## Responsibilities

### 1) Produce and maintain user-facing documentation
- Feature guides: creating incomes/expenses, recurring transactions, installments, categories, transaction status updates, family onboarding/bootstrap.
- UI copy notes (if applicable): how labels map to domain terms (income/expense/transaction row).

### 2) Produce and maintain contributor-facing documentation
- Architecture overview and module map.
- Domain model reference (Family, FamilyMember, Category, TransactionRow).
- “How to extend” guides for:
  - transaction form schemas (`IncomeFormValues`, `ExpenseFormValues`, parsed equivalents)
  - recurrence logic (`generateRecurrenceDates`, `generateInstallmentDates`, `isDateInRange`)
  - shared formatting (`formatMoneyBRL`, `formatDateShort`)
  - bootstrap flows (`ensureFamilyForUser`)
  - data hooks (`useTransactions`, `useDeleteTransaction`, `useUpdateTransactionStatus`, `useCategories`, `useAuth`)

### 3) Keep inline documentation accurate
- Ensure exported utilities and hooks have doc comments clarifying:
  - inputs/outputs
  - edge cases
  - timezone/date assumptions
  - error behavior

### 4) Documentation in PRs
- Add or update docs in the same PR as behavior changes.
- Provide a short “Docs impact” note in PR description: what changed, what docs updated, what might still be missing.

---

## Repository Starting Points (Documentation-Relevant)

> Focus on the modules that define business rules and the contract between UI ↔ data ↔ domain.

- `src/lib/`
  - Shared utilities that influence displayed values and core business behavior
  - **Recurrence/installments** and **formatting** are key user-visible behaviors

- `src/features/transactions/`
  - Transaction schemas and types that define the shape of form input and parsed domain values
  - Central area for documenting transaction creation/editing rules

- Hooks (locations inferred from symbols; confirm in repo):
  - `useTransactions.ts` (`useTransactions`, `useDeleteTransaction`, `useUpdateTransactionStatus`)
  - `useCategories.ts` (`useCategories`)
  - `useAuth.ts` (`useAuth`)
  - These define the “API” that UI uses—document their expectations and effects

- Data model / database types (from symbol list):
  - `database.ts` defines interfaces: `Family`, `FamilyMember`, `Category`, `TransactionRow`
  - These types are canonical for describing stored data and should be referenced in docs

---

## Key Files and Their Purpose (Canonical Touchpoints)

### Domain & Data Contracts
- `database.ts`
  - Interfaces:
    - `Family` (database.ts:20)
    - `FamilyMember` (database.ts:26)
    - `Category` (database.ts:34)
    - `TransactionRow` (database.ts:45)
  - **Docs role:** define glossary + data reference. Whenever fields change, update the model docs.

### Transactions & Validation
- `src/features/transactions/transactionSchema.ts`
  - Types:
    - `IncomeFormValues` (line ~39)
    - `ExpenseFormValues` (line ~40)
    - `IncomeFormParsed` (line ~76)
    - `ExpenseFormParsed` (line ~77)
  - **Docs role:** define “what the forms accept” vs “what the app stores/uses after parsing.”
  - Document required fields, optional fields, defaults, and validation constraints.

### Utilities (User-visible behavior)
- `src/lib/recurrence.ts`
  - `generateRecurrenceDates` (line ~36)
  - `generateInstallmentDates` (line ~67)
  - `isDateInRange` (line ~83)
  - **Docs role:** describe recurrence rules in plain language and provide examples.

- `src/lib/format.ts`
  - `formatMoneyBRL` (line ~4)
  - `formatDateShort` (line ~11)
  - **Docs role:** define formatting standards in UI and examples for Brazilian locale.

- `src/lib/bootstrapFamily.ts`
  - `ensureFamilyForUser` (line ~6)
  - **Docs role:** document onboarding/bootstrap behavior and expected side-effects.

### Hooks (Operational API for UI)
- `useTransactions.ts`
  - `useTransactions` (line ~5)
  - `useDeleteTransaction` (line ~28)
  - `useUpdateTransactionStatus` (line ~43)

- `useCategories.ts`
  - `useCategories` (line ~5)

- `useAuth.ts`
  - `useAuth` (line ~4)

**Docs role for hooks:** provide usage contracts:
- parameters
- returned data shape
- caching/invalidations (if any)
- error/loading states
- side effects (e.g., mutations, status changes)

---

## Architecture Context (Documentation Map)

### Utils (`src/lib`)
**Purpose:** shared functions that implement business rules and consistent presentation.

Document especially:
- **Recurrence & installments**
  - What counts as a “recurring” transaction vs “installments”
  - How dates are generated, and what constraints apply
- **Date range logic**
  - How filtering or inclusion works (`isDateInRange`)
- **Formatting**
  - Currency formatting (BRL) and date formatting (short format)

### Models / Transaction Feature (`src/features/transactions`)
**Purpose:** defines transaction form schema and parsed domain values.

Document especially:
- Differences between `*FormValues` and `*FormParsed`
- Validation rules and their rationale
- How categories and family context relate to transactions

### Data Model (`database.ts`)
**Purpose:** canonical types that describe stored entities.

Document especially:
- Entity relationships (Family → Members → Transactions/Categories, if applicable)
- Field-level semantics for TransactionRow:
  - status, amount, dates, recurrence/installment fields, category linkage, etc. (mirror actual fields)

---

## Documentation Touchpoints (Where to Put Docs)

If these exist, keep them updated; if not, create them (lightweight is fine):
- `README.md`
  - Project overview, setup, environment variables, running/tests
- `docs/` (recommended)
  - `docs/index.md` – documentation landing page
  - `docs/domain-model.md` – Family/Member/Category/TransactionRow reference
  - `docs/transactions.md` – incomes/expenses, statuses, categories, edit rules
  - `docs/recurrence-and-installments.md` – recurrence/installment behavior + examples
  - `docs/hooks.md` – “API” of data hooks used by UI
  - `docs/formatting.md` – money/date formatting conventions

Inline documentation:
- JSDoc/TSDoc blocks on exported functions and types in:
  - `src/lib/*.ts`
  - `src/features/transactions/*.ts`
  - hook files (`use*.ts`)
  - `database.ts`

---

## Best Practices (Derived from This Codebase’s Key Exports)

### 1) Treat exported utilities and types as public contracts
If it’s exported (e.g., `generateRecurrenceDates`, `IncomeFormParsed`), document it like an API:
- Signature and intent
- Input constraints (nullability, min/max, “must be ISO date”, etc.)
- Output guarantees (ordering, uniqueness, timezone assumptions)
- Example usage

### 2) Document domain behavior with examples (not just prose)
For recurrence/installments, always include:
- One example with “simple monthly recurrence”
- One example crossing month boundaries (e.g., 31st to shorter months)
- One example showing date-range filtering (`isDateInRange`)

### 3) Distinguish “form values” vs “parsed values”
Use consistent language:
- **Form Values**: raw user input; may contain strings, partial fields, UI-specific formats.
- **Parsed**: normalized values; ready for persistence and calculations.

Include a conversion table:
- field name → form representation → parsed representation → notes

### 4) Keep formatting docs aligned with UI expectations
When documenting amounts and dates:
- Show `formatMoneyBRL(1234.5)` expected output
- Show `formatDateShort(new Date(...))` expected output
- Call out locale and timezone assumptions explicitly (BRL implies pt-BR formatting)

### 5) Prefer “single source of truth” linking
In docs pages, link to:
- types in `database.ts`
- schema in `transactionSchema.ts`
- recurrence logic in `recurrence.ts`

Avoid duplicating long lists of fields in multiple places—centralize them in a model reference and link.

---

## Standard Workflows (Step-by-Step)

### Workflow A — Document a change to recurrence/installment behavior
**Trigger:** changes in `src/lib/recurrence.ts`

1. **Identify changed public behavior**
   - Which exported function changed: `generateRecurrenceDates`, `generateInstallmentDates`, `isDateInRange`
   - Determine user-visible effects (transaction schedule, filtering, UI date lists)

2. **Update inline docs**
   - Add/adjust doc comment above the function:
     - parameters (including expected date types/format)
     - whether the end date is inclusive
     - ordering and deduplication rules
     - edge cases (DST, month length, leap years)

3. **Update `docs/recurrence-and-installments.md`**
   - “Rules” section: plain language summary
   - “Examples” section: include before/after examples for the changed behavior
   - “FAQ” section: clarify common misunderstandings (recurrence vs installments)

4. **Cross-link from transactions docs**
   - Update `docs/transactions.md` where it references recurrence/installments to match new logic.

5. **PR documentation checklist**
   - Add “Docs updated” note with links to edited docs files.

---

### Workflow B — Document transaction form/schema changes
**Trigger:** changes in `src/features/transactions/transactionSchema.ts`

1. **Inventory affected types**
   - `IncomeFormValues`, `ExpenseFormValues`, `IncomeFormParsed`, `ExpenseFormParsed`

2. **Update schema reference docs**
   - In `docs/transactions.md`, update:
     - required vs optional fields
     - validation constraints (min/max, allowed enums)
     - defaulting behavior during parsing

3. **Add “Field Semantics” notes**
   - Explain what each field means in the domain (especially dates, status, category, recurrence/installment fields)

4. **Ensure consistency with `TransactionRow`**
   - If parsed schema maps into `TransactionRow`, verify that docs reflect actual stored fields and transformations.

---

### Workflow C — Document data hook behavior (UI-facing “API”)
**Trigger:** changes in `useTransactions.ts`, `useCategories.ts`, `useAuth.ts`

1. **For each hook, document:**
   - What it returns (data shape, state flags)
   - What parameters it accepts
   - Side effects (mutations, status updates, deletions)
   - Error cases and recommended UI handling

2. **Add a usage snippet**
   - Minimal example of calling the hook and using returned values
   - Keep snippets aligned with actual patterns in codebase (naming conventions and types)

3. **Update `docs/hooks.md`**
   - Each hook gets its own subsection with signature-like formatting and notes.

---

### Workflow D — Document bootstrap/onboarding behavior
**Trigger:** changes in `src/lib/bootstrapFamily.ts` (`ensureFamilyForUser`)

1. **Clarify when bootstrap runs**
   - On first login? On app load? On route entry? (confirm in code)
2. **Document side-effects**
   - What gets created (Family, default categories, membership)
3. **Add troubleshooting**
   - Common issues: missing family, duplicate family creation prevention, permission/authorization expectations

---

## Writing Conventions (Project-Specific)

- Use the domain terms consistently:
  - **Family**, **Family Member**, **Category**, **Transaction**
  - **Income** and **Expense** as transaction subtypes (as implied by schema types)
- Use “BRL” and Brazilian formatting language when discussing currency/date output.
- Date and amount examples should match what the app outputs via:
  - `formatMoneyBRL`
  - `formatDateShort`
- When uncertain about behavior, prefer:
  - linking to the function/type definition
  - describing observable behavior (“returns an array of dates…”) rather than assumptions

---

## Key Symbols for This Agent (Reference)

### Data model (source of truth for glossary)
- `Family` (interface) — `database.ts:20`
- `FamilyMember` (interface) — `database.ts:26`
- `Category` (interface) — `database.ts:34`
- `TransactionRow` (interface) — `database.ts:45`

### Utilities
- `generateRecurrenceDates` — `src/lib/recurrence.ts:36`
- `generateInstallmentDates` — `src/lib/recurrence.ts:67`
- `isDateInRange` — `src/lib/recurrence.ts:83`
- `formatMoneyBRL` — `src/lib/format.ts:4`
- `formatDateShort` — `src/lib/format.ts:11`
- `ensureFamilyForUser` — `src/lib/bootstrapFamily.ts:6`

### Hooks
- `useTransactions` — `useTransactions.ts:5`
- `useDeleteTransaction` — `useTransactions.ts:28`
- `useUpdateTransactionStatus` — `useTransactions.ts:43`
- `useCategories` — `useCategories.ts:5`
- `useAuth` — `useAuth.ts:4`

---

## Collaboration Checklist (Definition of Done)

1. **Confirm scope**
   - What changed: utility, schema, hook, model, UI behavior?
2. **Locate the contract**
   - Identify the exported symbol(s) involved.
3. **Update inline documentation**
   - Add/adjust doc comments for exported functions/types.
4. **Update/author docs pages**
   - Add examples and edge-case notes for user-visible behavior.
5. **Cross-check terminology**
   - Ensure consistent naming across docs (Income/Expense/TransactionRow).
6. **Link to code**
   - Provide direct file references in docs where appropriate.
7. **PR-ready**
   - Include a short “Docs impact” note and list updated files.
8. **Post-merge follow-up**
   - If new concepts were introduced (e.g., new status or recurrence mode), add them to the glossary/domain model.

---

## Hand-off Notes (What to Leave Behind)

When finishing a docs task, provide:
- **Updated files list** (docs pages + inline docs)
- **Summary of behavior documented**
- **Open questions/assumptions** (e.g., timezone assumptions, inclusivity of date range)
- **Suggested next docs improvements**
  - e.g., add a “Transactions lifecycle” diagram, or a “Recurrence edge cases” section if missing

---
