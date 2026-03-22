## Glossary & Domain Concepts

This project (“family-finance-hub”) is a family-oriented personal finance app focused on recording **income** and **expenses**, categorizing them, and presenting them on a **dashboard**. The domain model is centered around a **Family** (a shared financial space), its **Members**, and **Transactions** (income/expense entries) that can be one-off, recurring, or installment-based.

Key domain areas:

- **Household scope (Family):** Users operate within a family/household context. Core bootstrapping ensures a family exists for an authenticated user (see `ensureFamilyForUser`).
- **Transactions:** A transaction is an income or expense entry with a kind, status, category, dates (including recurring/installments), and amount.
- **Categories:** Expenses and incomes can be organized by categories (and category “kind”).
- **Recurrence & installments:** The system supports generating repeated dates and installment schedules (`generateRecurrenceDates`, `generateInstallmentDates`) and uses range checks (`isDateInRange`) for filtering/visibility.
- **UI entry flows:** Separate entry experiences for Income and Expense pages and a shared entry route (`TransactionEntryPage`) represent user workflows for creating transactions.

For an overview of the system and how these concepts map to features/pages, see: [project-overview.md](./project-overview.md).

---

## Type Definitions

> Links below reference the source-of-truth TypeScript definitions. Use these when extending the domain model, building UI forms, or integrating hooks/components.

### Domain / Database Types (`src/types/database.ts`)

- [`Family`](../src/types/database.ts) — interface; family/household entity.
- [`FamilyMember`](../src/types/database.ts) — interface; membership/user association to a family.
- [`Category`](../src/types/database.ts) — interface; transaction category entity.
- [`TransactionRow`](../src/types/database.ts) — interface; canonical transaction record used across UI and logic.

### Auth Types

- [`AuthContextValue`](../src/contexts/auth-context.ts) — exported type describing the auth context contract consumed via `useAuth`.

### Transaction Form Types (`src/features/transactions/transactionSchema.ts`)

- [`IncomeFormValues`](../src/features/transactions/transactionSchema.ts) — exported type; raw income form values (UI-level).
- [`ExpenseFormValues`](../src/features/transactions/transactionSchema.ts) — exported type; raw expense form values (UI-level).
- [`IncomeFormParsed`](../src/features/transactions/transactionSchema.ts) — exported type; parsed/validated income values (domain-ready).
- [`ExpenseFormParsed`](../src/features/transactions/transactionSchema.ts) — exported type; parsed/validated expense values (domain-ready).

### Transaction Build Types (`src/features/transactions/buildTransactionInserts.ts`)

- [`FormKind`](../src/features/transactions/buildTransactionInserts.ts) — exported type; distinguishes which form flow is being processed (income vs expense).
- [`BuildArgs`](../src/features/transactions/buildTransactionInserts.ts) — exported type; inputs to building one or more persisted transaction rows.

### List/Filtering Types

- [`KindFilter`](../src/components/TransactionList.tsx) — exported type; transaction kind filtering for list rendering.
- [`SortKey`](../src/components/TransactionList.tsx) — exported type; sorting keys supported by the transaction list.

### Environment Types (Vite)

- [`ImportMetaEnv`](../src/vite-env.d.ts) — interface; typed environment variables.
- [`ImportMeta`](../src/vite-env.d.ts) — interface; Vite import meta augmentation.

---

## Enumerations

This codebase primarily models “enums” as **string union types** (TypeScript `type`) rather than `enum` declarations. These are still treated as enumerations across UI and domain logic.

### Domain Enumerations (`src/types/database.ts`)

- [`CategoryKind`](../src/types/database.ts) — categorizes categories (e.g., income vs expense buckets).
- [`IncomeSource`](../src/types/database.ts) — identifies income source classification.
- [`ExpenseKind`](../src/types/database.ts) — identifies expense classification (e.g., fixed/variable patterns, depending on implementation).
- [`EntryMode`](../src/types/database.ts) — indicates how a transaction is entered (single, recurring, installment, etc.).
- [`RecurrenceFrequency`](../src/types/database.ts) — recurrence cadence used by recurrence utilities.
- [`TransactionKind`](../src/types/database.ts) — high-level kind of transaction (income vs expense).
- [`TransactionStatus`](../src/types/database.ts) — lifecycle state of a transaction (e.g., planned/paid/pending depending on implementation).

### UI Enumerations (list/sort)

- [`KindFilter`](../src/components/TransactionList.tsx) — UI filter options for lists.
- [`SortKey`](../src/components/TransactionList.tsx) — UI sort options for lists.

---

## Core Terms

- **Family**
  - **Meaning:** A shared financial “workspace” representing a household.
  - **Why it matters:** Most data is implicitly scoped to a family; enables multi-member finance tracking.
  - **Where it appears:** `Family` type (`src/types/database.ts`), bootstrapping (`ensureFamilyForUser` in `src/lib/bootstrapFamily.ts`), auth/provider flow.

- **Family Member**
  - **Meaning:** A user associated with a family (role/relationship may be implicit in current model).
  - **Why it matters:** Enables attribution and shared access patterns.
  - **Where it appears:** `FamilyMember` type (`src/types/database.ts`).

- **Transaction**
  - **Meaning:** A financial record representing an income or an expense.
  - **Why it matters:** Core unit displayed, filtered, sorted, and persisted.
  - **Where it appears:** `TransactionRow` (`src/types/database.ts`), list UI (`src/components/TransactionList.tsx`), pages (`src/pages/*`), hooks (`src/hooks/useTransactions.ts`).

- **Transaction Kind**
  - **Meaning:** Whether a transaction is an **income** or **expense** (and potentially other kinds if extended).
  - **Why it matters:** Drives routing (`TransactionEntryPage`), form schema selection, and filtering (`KindFilter`).
  - **Where it appears:** `TransactionKind` (`src/types/database.ts`), `TransactionEntryPage` (`src/pages/TransactionEntryPage.tsx`), `TransactionList`.

- **Transaction Status**
  - **Meaning:** State of a transaction in its lifecycle (e.g., pending vs completed).
  - **Why it matters:** Enables marking items as done/paid and drives dashboard calculations and list grouping.
  - **Where it appears:** `TransactionStatus` (`src/types/database.ts`), mutation hook `useUpdateTransactionStatus` (`src/hooks/useTransactions.ts`), defaulting logic in `buildTransactionInserts`.

- **Category**
  - **Meaning:** A label/group for transactions (e.g., “Groceries”, “Rent”, “Salary”).
  - **Why it matters:** Primary reporting and browsing dimension.
  - **Where it appears:** `Category` (`src/types/database.ts`), category fetching (`useCategories` in `src/hooks/useCategories.ts`), categories UI (`src/pages/CategoriesPage.tsx`), labeling in `TransactionList`.

- **Category Kind**
  - **Meaning:** A category classification (commonly aligned to income vs expense).
  - **Why it matters:** Prevents mixing incompatible categories in a given entry flow.
  - **Where it appears:** `CategoryKind` (`src/types/database.ts`), category labeling logic in `TransactionList`.

- **Entry Mode**
  - **Meaning:** How a transaction is created: single entry, recurring schedule, or installments.
  - **Why it matters:** Determines how many transaction rows are generated and which dates are used.
  - **Where it appears:** `EntryMode` (`src/types/database.ts`), transaction building (`buildTransactionRows`).

- **Recurrence**
  - **Meaning:** Repeating schedule generator for transactions.
  - **Why it matters:** Produces multiple dated entries from a single user intent.
  - **Where it appears:** `generateRecurrenceDates`, `addByFrequency` (`src/lib/recurrence.ts`), `RecurrenceFrequency` type.

- **Installments**
  - **Meaning:** Splitting an amount into N scheduled payments/entries.
  - **Why it matters:** Common in household budgeting (e.g., purchases paid in multiple months).
  - **Where it appears:** `generateInstallmentDates` (`src/lib/recurrence.ts`), transaction building pipeline.

- **Parsed Form Values**
  - **Meaning:** Validated and normalized form payload ready for domain/persistence.
  - **Why it matters:** Separates UI input quirks (strings, locale formatting) from consistent domain representations.
  - **Where it appears:** `IncomeFormParsed`, `ExpenseFormParsed` (`src/features/transactions/transactionSchema.ts`).

- **Transaction Build / Inserts**
  - **Meaning:** The transformation from a single form submission into one or more persisted transaction rows.
  - **Why it matters:** Centralizes creation logic across entry modes and kinds.
  - **Where it appears:** `buildTransactionRows`, `BuildArgs`, `FormKind` (`src/features/transactions/buildTransactionInserts.ts`).

- **Formatting (BR locale)**
  - **Meaning:** Display helpers for money and dates in Brazilian formats.
  - **Why it matters:** Consistent UI and reduced formatting duplication.
  - **Where it appears:** `formatMoneyBRL`, `formatDateShort` (`src/lib/format.ts`).

---

## Acronyms & Abbreviations

- **BRL**
  - **Meaning:** Brazilian Real (currency).
  - **Where it appears:** `formatMoneyBRL` (`src/lib/format.ts`) and money display across pages/components.

- **UI**
  - **Meaning:** User Interface.
  - **Where it appears:** Pages in `src/pages`, components in `src/components`.

- **Vite**
  - **Meaning:** Frontend build tool and dev server.
  - **Where it appears:** `ImportMetaEnv` / `ImportMeta` (`src/vite-env.d.ts`).

---

## Personas / Actors

The app is designed for a mixed audience: non-technical household members and developers maintaining/extending the product.

### Household Member (Primary User)
- **Goals**
  - Record expenses and incomes quickly.
  - Track what’s paid vs pending.
  - Understand spending patterns via categories and dashboard summaries.
- **Key workflows**
  - Sign in → land on dashboard (`DashboardPage`).
  - Add income (`IncomePage`) or add expense (`ExpensePage`) or use a unified entry route (`TransactionEntryPage`).
  - Review and manage entries in lists (`TransactionList`), including filtering/sorting and status updates.
  - Manage categories (`CategoriesPage`).
- **Pain points addressed**
  - Re-entering repeating expenses/incomes (handled by recurrence/installments generation).
  - Inconsistent currency/date formatting (handled by shared formatting utilities).

### Developer / Maintainer
- **Goals**
  - Add new fields to transactions/categories with minimal breakage.
  - Extend recurrence/status logic safely.
  - Keep UI and domain validation aligned.
- **Key workflows**
  - Update domain types (`src/types/database.ts`).
  - Update form schema/types (`src/features/transactions/transactionSchema.ts`).
  - Update row generation (`src/features/transactions/buildTransactionInserts.ts`) and list behavior (`src/components/TransactionList.tsx`).
  - Ensure auth/family bootstrapping remains valid (`src/lib/bootstrapFamily.ts`, auth context/provider).

---

## Domain Rules & Invariants

> These rules are inferred from the public API and file responsibilities. When changing behavior, ensure both UI schemas and row-building logic remain consistent.

### Family scoping
- A user must have a valid **Family** context to operate.
- Bootstrapping logic (`ensureFamilyForUser`) should be treated as the invariant enforcer: app flows assume a family exists once authenticated.

### Transaction creation produces rows
- A single form submission may produce **one or many** `TransactionRow` entries depending on `EntryMode`:
  - **Single** → exactly one row.
  - **Recurring** → multiple rows based on `RecurrenceFrequency` and date generation.
  - **Installments** → multiple rows based on installment schedule generation.

### Recurrence and date computations
- Recurrence/installment date generation should be deterministic and based on:
  - Start date (from form)
  - Frequency (`RecurrenceFrequency`) or count (installments)
- Range checks (`isDateInRange`) should be used consistently when filtering what’s shown for a given period (e.g., month views).

### Status mutations are first-class
- Transaction status is expected to be mutable post-creation (see `useUpdateTransactionStatus`).
- Any new status values added to `TransactionStatus` should also update:
  - Defaults in build logic (`buildTransactionInserts.ts`)
  - UI labels/filters/grouping in `TransactionList`
  - Any dashboard aggregations (in `DashboardPage` and related selectors/utilities)

### Localization expectations (Brazil)
- Money formatting should use BRL conventions (`formatMoneyBRL`).
- Date formatting in the UI should use the shared short format (`formatDateShort`) to avoid inconsistent locale output.

---

## Related Resources

- [project-overview.md](./project-overview.md)
