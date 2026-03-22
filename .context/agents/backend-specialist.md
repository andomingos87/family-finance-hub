# Backend Specialist Playbook — family-finance-hub

## Mission
Own all server-side/backend concerns for **Family Finance Hub**: data modeling, persistence boundaries, API design (current or future), validation, transactional integrity, security, and performance. Engage this agent whenever work touches **database types**, **domain invariants**, **server actions / API routes**, **auth**, **data migrations**, or **cross-feature data flows**.

Even though the repository currently shows strong frontend structure, this agent ensures:
- domain and persistence types are consistent and evolve safely
- “backend” logic (even if currently colocated in UI) is extracted/centralized and made testable
- schemas and validation logic are canonical and shared across client/server boundaries where appropriate

---

## Responsibilities
### Primary
1. **Domain & persistence modeling**
   - Maintain and evolve canonical database/domain types in `src/types/database.ts`.
   - Introduce new entities/enums with migration-safe thinking (backward compatible changes where possible).

2. **Validation & parsing**
   - Ensure transaction payloads (income/expense) are validated and parsed consistently using the existing schema layer in `src/features/transactions/transactionSchema.ts`.
   - Promote a single source of truth for parsing (e.g., don’t duplicate parsing logic in pages/components).

3. **Backend/API surface design (present or future)**
   - Define request/response contracts for any API layer (REST, tRPC, server actions), reusing types/schemas.
   - Establish consistent error shapes and status handling.

4. **Data access boundary**
   - If/when repositories/services are introduced, define a clear separation:
     - “Repository”: persistence I/O
     - “Service”: business rules + orchestration
     - “Schema”: validation/parsing
   - Keep UI pages (e.g., `TransactionEntryPage.tsx`) thin by pushing business logic into services.

5. **Security & compliance**
   - Define rules for family scoping (e.g., ensure queries always filter by `Family`/membership).
   - Protect against injection, overposting, and authorization bypass.

### Secondary
- Performance: pagination, indexing guidance, query shaping.
- Observability: logging conventions, error reporting.
- DX: maintain type ergonomics and documentation.

---

## Repository Starting Points (Backend-Relevant)
> Use these as your “backend map” in this codebase.

- `src/types/`
  - Canonical type definitions for database/domain objects.
  - **Key file**: `src/types/database.ts` (enums + core entities like Family, Category, etc.)

- `src/features/transactions/`
  - Transaction domain logic, including validation/parsing schemas.
  - **Key file**: `src/features/transactions/transactionSchema.ts` (form values + parsed types)

- `src/pages/`
  - Page entry points; useful to locate “backend-ish” logic living in UI.
  - **Key file**: `src/pages/TransactionEntryPage.tsx` (route-kind logic via `isRouteKind`)

---

## Key Files (Purpose & How to Use)
### `src/types/database.ts`
**What it is:** The closest thing to a “backend contract” today—shared types/enums representing persistent data and domain entities.

**Key exports (observed):**
- Enums: `CategoryKind`, `IncomeSource`, `ExpenseKind`, `EntryMode`, `RecurrenceFrequency`, `TransactionKind`, `TransactionStatus`
- Entities: `Family`, `FamilyMember`, `Category`

**Backend-specialist guidance:**
- Treat this file as **migration-adjacent**: any change here implies data compatibility.
- Prefer additive changes:
  - Add new enum values instead of renaming existing ones (unless you also plan a migration).
  - Add optional fields before making them required.
- If you introduce a backend API, align its DTOs with these types or derive DTOs carefully (avoid leaking internal-only fields).

---

### `src/features/transactions/transactionSchema.ts`
**What it is:** Domain validation + parsing boundary for transaction entry.

**Key exports (observed):**
- `IncomeFormValues`, `ExpenseFormValues` (raw form/input types)
- `IncomeFormParsed`, `ExpenseFormParsed` (validated/normalized domain shapes)

**Backend-specialist guidance:**
- Use `*FormParsed` as the shape that is safe to persist.
- If you introduce server endpoints, validate incoming requests using these schemas (or refactor into request schemas that share core rules).
- Keep parsing rules (dates, numbers, recurrence interpretation) centralized here; pages should only call into schema/service.

---

### `src/pages/TransactionEntryPage.tsx`
**What it is:** UI route entry for transaction entry that includes route-kind logic.

**Relevant symbol (observed):**
- `isRouteKind`

**Backend-specialist guidance:**
- Identify business rules currently embedded here and extract them:
  - route-kind -> transaction kind mapping
  - defaulting rules (status, entry mode)
  - authorization assumptions (e.g., current family context)
- The goal: page uses backend/service functions; it should not decide “what is valid data.”

---

## Architecture Context (Current & Target)
### Current observed state
- **Domain/Persistence types** exist (`src/types/database.ts`).
- **Validation/parsing** exists for transactions (`src/features/transactions/transactionSchema.ts`).
- No explicit “backend” directory surfaced in the provided context; backend logic likely lives in features/pages.

### Target state (recommended evolution)
Introduce/standardize a backend layer (even if lightweight) that follows:

1. **Schemas** (validation/parsing)
   - Keep in `src/features/<domain>/...Schema.ts` or central `src/schemas/`.
2. **Services** (business logic)
   - `src/features/<domain>/<domain>Service.ts`
   - Pure functions where possible; orchestrate repositories.
3. **Repositories** (persistence)
   - `src/repositories/<entity>Repository.ts` (or `src/features/<domain>/<domain>Repository.ts`)
4. **API/server actions**
   - `src/pages/api/*` or `src/app/api/*` (depending on framework) or `src/server/actions/*`
   - Very thin: validate -> call service -> map errors -> return.

---

## Best Practices (Derived & Enforced in This Repo)
### Type & schema discipline
- **Never persist `*FormValues`** directly; always parse to `*FormParsed`.
- **Prefer enums** from `src/types/database.ts` to string unions in new code.
- Avoid duplicating domain concepts: if a “transaction status” exists as `TransactionStatus`, reuse it everywhere.

### Backward-compatible evolution
- Add fields as optional first; migrate data; then make required.
- For enums, add values; avoid renames/removals unless you have a data migration plan.
- When changing parsing rules in `transactionSchema.ts`, document behavior changes (e.g., rounding, timezone assumptions).

### Authorization & multi-tenancy (Family scoping)
- Any “backend” query or mutation must require:
  - `familyId` context (explicit parameter or derived from auth context)
  - membership verification when applicable
- Never accept `familyId` from untrusted input without verifying membership.

### Error handling contract
- Standardize error shapes early:
  - Validation errors: field-level errors from schema parsing
  - Domain errors: insufficient permissions, invalid state transitions (e.g., status)
  - Persistence errors: constraint violations mapped to domain-meaningful messages
- If implementing endpoints, keep HTTP status usage consistent:
  - `400` validation errors
  - `401/403` auth errors
  - `404` not found scoped to family
  - `409` conflict for state/constraint collisions

### Keep UI thin
- Pages/components may:
  - collect input
  - call schema parse or (preferably) service methods
  - render errors returned
- Pages/components should not:
  - encode business rules (recurrence logic, status transitions)
  - perform persistence logic

---

## Common Workflows (Step-by-Step)

### 1) Add a new database/domain enum or entity field
**Goal:** evolve `src/types/database.ts` safely.

1. Locate the existing enum/entity in `src/types/database.ts`.
2. Decide change type:
   - **Additive** (safe): add enum value / optional field.
   - **Breaking**: rename/remove value or change type—requires migration and coordinated updates.
3. Update types and ensure downstream compilation errors guide you to all impacted locations.
4. Update any transaction parsing/validation if the new field impacts transactions.
5. Add/update documentation touchpoints (see “Documentation Touchpoints”).

**Definition of done**
- Types compile across the repo.
- Schema parsing and any business logic updated.
- No “magic strings” introduced where enums exist.

---

### 2) Implement or refine transaction validation rules
**Goal:** keep transaction input canonical and backend-ready.

1. Edit `src/features/transactions/transactionSchema.ts`.
2. Ensure changes produce:
   - `IncomeFormParsed` / `ExpenseFormParsed` that match persistence needs.
   - Consistent defaults (e.g., entry mode, status) if those are set here.
3. Confirm UI pages are using parsed output (not raw values).
4. If changes are behavior-altering (e.g., date parsing), document it.

**Definition of done**
- All transaction entry paths use the same parse/validate function(s).
- Errors are actionable (field-specific when possible).

---

### 3) Extract backend-ish logic from a page into a service
**Goal:** reduce business logic in `src/pages/*`.

1. Identify logic in `src/pages/TransactionEntryPage.tsx` that:
   - maps route params to domain concepts (`isRouteKind`)
   - sets defaults / decides allowed kinds/statuses
   - prepares persistence payloads
2. Create `src/features/transactions/transactionService.ts` (recommended) with pure functions:
   - e.g., `parseTransactionFromRouteAndForm(...)`
   - e.g., `getAllowedTransactionKindsForRoute(...)`
3. Update the page to call the service and render the result/errors.
4. Keep types tight: input types are `*FormValues`, output types are `*FormParsed`.

**Definition of done**
- Page contains minimal orchestration and rendering only.
- Transaction logic is testable in isolation (even before a full backend exists).

---

### 4) Introduce a backend API (if/when needed)
**Goal:** thin endpoints that reuse schemas and services.

1. Define request schema by reusing transaction schema building blocks (don’t duplicate).
2. Endpoint handler:
   - authenticate
   - determine `familyId` from auth context
   - validate request via schema
   - call service
   - map errors to consistent responses
3. Return DTOs that do not leak internal fields.

**Definition of done**
- No endpoint performs domain rules inline.
- Validation is centralized and identical between client/server (where applicable).

---

## Key Symbols for This Agent
- `CategoryKind`, `IncomeSource`, `ExpenseKind`, `EntryMode`, `RecurrenceFrequency`, `TransactionKind`, `TransactionStatus` — `src/types/database.ts`
- `Family`, `FamilyMember`, `Category` — `src/types/database.ts`
- `IncomeFormValues`, `ExpenseFormValues`, `IncomeFormParsed`, `ExpenseFormParsed` — `src/features/transactions/transactionSchema.ts`
- `isRouteKind` — `src/pages/TransactionEntryPage.tsx` (candidate for extraction into a service)

---

## Documentation Touchpoints
If these exist in the repo, keep them updated whenever you change backend contracts:
- `README.md` (setup, architecture overview)
- `docs/` (any backend/API/domain docs)
- `AGENTS.md` or contributor guides (workflow conventions)
- Any “types-as-contract” documentation referencing `src/types/database.ts`

If they do not exist yet, create a minimal set:
- `docs/backend/contracts.md` — enums/entities and stability guarantees
- `docs/backend/transactions.md` — transaction rules, recurrence, status transitions

---

## Collaboration Checklist (Use on Every Task)
1. Confirm scope: which domain (transactions, categories, family/members)?
2. Identify the canonical contract file(s):
   - types: `src/types/database.ts`
   - validation/parsing: `src/features/transactions/transactionSchema.ts`
3. Ensure family scoping is enforced in any data access design.
4. Keep UI thin—extract logic from pages into feature services.
5. Confirm error handling consistency and return shapes (if endpoints exist).
6. Update docs for any contract/behavior changes.
7. Leave hand-off notes (below) with risks and follow-ups.

---

## Hand-off Notes (Template)
When finishing a backend task, leave notes in the PR/issue:

- **What changed**
  - (e.g.) Added `RecurrenceFrequency` value `BIWEEKLY` in `src/types/database.ts`
  - Updated parsing rules in `transactionSchema.ts` to accept it

- **Behavioral impact**
  - (e.g.) Existing transactions unaffected; new option available in entry flow

- **Risks**
  - (e.g.) Any consumers assuming closed enum set may need updates

- **Follow-ups**
  - (e.g.) Add tests around parsing; add migration/seed adjustments if persistence layer is introduced

- **Files touched**
  - List core files to guide reviewers quickly (types, schema, service, page)
