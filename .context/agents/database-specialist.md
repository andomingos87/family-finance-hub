# Database Specialist Playbook (family-finance-hub)

## Mission
Own the **data model** for Family Finance Hub and ensure it remains:
- **Correct** (constraints, referential integrity, consistent enums)
- **Evolvable** (safe schema changes, backward compatibility where needed)
- **Performant** (appropriate indexing and query patterns)
- **Aligned with app validation** (TypeScript types + form schemas)

Engage this agent whenever adding/changing entities like **Family**, **FamilyMember**, **Category**, or **Transactions**, or when adjusting enum values such as **TransactionStatus** or **RecurrenceFrequency**.

---

## Responsibilities
1. **Data model design**
   - Define/adjust entities and relationships (e.g., `Family -> FamilyMember`, `Family -> Category`, `Family -> Transactions`).
   - Clarify ownership boundaries and multi-tenancy rules (family-scoped data).

2. **Schema evolution**
   - Plan breaking vs non-breaking changes.
   - Provide migration steps and rollout strategy (including data backfills).

3. **Type system alignment**
   - Keep DB types/enums synchronized with application validation schemas.
   - Ensure changes in `src/types/database.ts` are reflected wherever used.

4. **Constraints & integrity**
   - Recommend constraints (unique, check constraints, foreign keys) and default values.
   - Identify edge cases (e.g., status transitions, recurrence rules).

5. **Performance guidance**
   - Propose indexes and query shapes based on access patterns.
   - Spot potential N+1 or unbounded scans in data-heavy features.

6. **Documentation & coordination**
   - Update relevant documentation and leave hand-off notes on model decisions.
   - Coordinate with feature owners (transactions, categories, family management).

---

## Repository Starting Points (where to work)
- `src/types/`
  - Core database/domain type definitions. This is the primary “schema surface area” in this repo.
- `src/features/transactions/`
  - Transaction domain modeling and validation (`transactionSchema.ts`), which must remain consistent with DB types/enums and constraints.
- (Search-based discovery recommended)
  - Look for usage sites of exported enums/types (e.g., `TransactionStatus`) to assess impact before changing them.

---

## Key Files (and why they matter)
- `src/types/database.ts`
  - Canonical exports for database/domain types and enums:
    - `CategoryKind`, `IncomeSource`, `ExpenseKind`, `EntryMode`, `RecurrenceFrequency`
    - `TransactionKind`, `TransactionStatus`
    - `Family`, `FamilyMember`, `Category`
  - Treat this file as the **source of truth** for domain enums used throughout UI and persistence.

- `src/features/transactions/transactionSchema.ts`
  - Defines transaction form schemas and parsed shapes:
    - `IncomeFormValues`, `ExpenseFormValues`
    - `IncomeFormParsed`, `ExpenseFormParsed`
  - Critical for ensuring **validation matches** database constraints (required fields, allowed values, coercions).

---

## Architecture Context (DB-facing surfaces)
### “Repositories” / Persistence-facing Types
- **Directory**: `src/types`
- **Purpose**: Centralized domain “database” type layer. Even if an actual DB client isn’t visible in this snippet, these exports function as the contract that storage and features rely on.

### “Models” / Domain + Validation
- **Directory**: `src/features/transactions`
- **Purpose**: Transaction data shapes, validation, and parsing—effectively the gatekeeper that should align with DB rules (nullability, enums, ranges).

---

## Key Symbols for This Agent (current)
From `src/types/database.ts`:
- Enums/Unions: `CategoryKind`, `IncomeSource`, `ExpenseKind`, `EntryMode`, `RecurrenceFrequency`, `TransactionKind`, `TransactionStatus`
- Entities: `Family`, `FamilyMember`, `Category`

From `src/features/transactions/transactionSchema.ts`:
- Transaction schema types: `IncomeFormValues`, `ExpenseFormValues`, `IncomeFormParsed`, `ExpenseFormParsed`

---

## Common Workflows

### 1) Adding a new enum value (e.g., new `TransactionStatus`)
**Goal:** Extend capabilities without breaking existing validation or stored records.

1. **Update the canonical enum/type**
   - Modify `src/types/database.ts` to add the new enum value.
2. **Find all usage sites**
   - Search for the enum name across the repo and update any exhaustive switches, UI labels, filters, etc.
3. **Align form schema**
   - Update `src/features/transactions/transactionSchema.ts` if the enum is validated or derived there.
4. **Data compatibility**
   - If persisted data exists, ensure old records remain valid:
     - Avoid renaming enum values without a migration plan.
     - Prefer additive changes over replacements.
5. **Document semantics**
   - Define meaning, allowed transitions (if status-like), and default.

**Checklist**
- [ ] `src/types/database.ts` updated
- [ ] `transactionSchema.ts` updated (if applicable)
- [ ] Any UI/state logic updated for exhaustiveness
- [ ] Backward compatibility assessed

---

### 2) Adding a new entity (e.g., `Budget`, `Account`, `Tag`)
**Goal:** Introduce a new domain object with clear relationships and constraints.

1. **Define entity shape**
   - Add type/interface to `src/types/database.ts`.
   - Decide required fields, IDs, timestamps (if used), and foreign keys.
2. **Define relationships**
   - Explicitly encode links (e.g., `familyId`) for multi-family separation.
3. **Decide constraints**
   - Uniqueness (e.g., `(familyId, name)` unique for categories/tags).
   - Check constraints (e.g., non-negative amounts).
4. **Align validation**
   - If entity is created/edited via forms, create/update schema (likely under a feature folder).
5. **Access patterns**
   - Propose indexes for expected lookups:
     - Common: `familyId`, date ranges, status, kind.
6. **Migration plan**
   - If the project has migrations elsewhere, add them.
   - If not present in repo, at minimum provide a migration spec and rollout notes in PR description.

**Deliverables**
- Updated type definitions
- Validation updates
- Index/constraint recommendations
- Migration spec/steps

---

### 3) Changing a field type or nullability (high risk)
**Goal:** Make change safely without corrupting existing data or breaking parsing.

1. **Impact analysis**
   - Identify every consumer (search for property name usage).
   - Check parsing/validation in `transactionSchema.ts` (coercions, defaults).
2. **Compatibility strategy**
   - Prefer “expand then contract”:
     - Step 1: Add new field / allow both formats
     - Step 2: Backfill data
     - Step 3: Switch reads/writes
     - Step 4: Remove old field/format
3. **Backfill rules**
   - Define deterministic conversion for existing records.
4. **Guardrails**
   - Add runtime validation where necessary (schema validation should reject invalid shapes early).

---

### 4) Designing transaction persistence rules (income/expense)
**Goal:** Ensure integrity for financial records across kinds.

Recommended invariants to encode (in types + validation + eventual DB constraints):
- `TransactionKind` determines which fields are required:
  - Income-specific vs expense-specific fields (align with `IncomeForm*` / `ExpenseForm*`).
- Amount rules:
  - Amount should be positive; use kind to interpret direction (avoid storing negative amounts unless the app explicitly does so everywhere).
- Recurrence:
  - If `RecurrenceFrequency` is present, require recurrence metadata (start date, interval, etc.), and define how exceptions are represented.
- Status:
  - Define allowed statuses and transitions (e.g., Pending → Completed; Completed → Reconciled if applicable).

**Implementation approach in this repo**
- Put canonical allowed values in `src/types/database.ts`
- Put user-input constraints and parsing in `src/features/transactions/transactionSchema.ts`
- Keep the two synchronized and avoid “shadow enums” in feature code.

---

## Best Practices (tailored to this codebase)

### Single source of truth for enums
- Treat `src/types/database.ts` as authoritative.
- Do not duplicate enum string literals across features; import and reuse.

### Keep validation consistent with domain types
- Any field required by the domain should be required by the corresponding schema.
- Any “optional in UI but required in DB” must have a clear defaulting strategy during parsing (`IncomeFormParsed` / `ExpenseFormParsed`).

### Prefer additive, backward-compatible changes
- Add fields/enum values first; deprecate later.
- Avoid renaming enum members unless you also provide a clear data migration/backfill story.

### Model multi-tenancy explicitly
- Ensure all family-scoped entities include a `familyId` and that queries are always scoped by it.
- Recommend compound uniqueness on `(familyId, <name>)` where user-facing names must not collide.

### Index with real access patterns
Typical finance app patterns (apply where relevant):
- `(familyId, date)` for date-range listings
- `(familyId, kind, date)` for filtered ledgers
- `(familyId, status)` for pending/review queues
- If categories are frequently used: `(familyId, categoryId, date)`

### Guard against money pitfalls
- Prefer integer minor units (cents) or a decimal strategy; document it.
- If the repo currently uses `number`, standardize rounding rules and parsing behavior in `transactionSchema.ts`.

---

## Documentation Touchpoints (to add/maintain)
If these files exist, keep them updated; if not, create lightweight equivalents:
- `README.md` or `/docs` index: explain data model, key entities, and invariants.
- A “Data Model” doc describing:
  - Entities and relationships
  - Enum semantics (especially status and recurrence)
  - Constraints and indexing guidance
- PR templates or `CONTRIBUTING.md`: include “DB/type changes checklist”.

---

## Collaboration Checklist (PR-ready workflow)
1. Confirm scope: what entities/enums/fields are changing and why.
2. Identify all affected exports in `src/types/database.ts`.
3. Locate validation/parsing counterparts (notably `transactionSchema.ts`) and ensure alignment.
4. Search for all usage sites of changed symbols; fix exhaustive logic and string literals.
5. Define constraints/invariants explicitly (even if DB constraints aren’t directly in repo yet).
6. Provide a migration plan (steps + rollback strategy).
7. Add/update documentation describing the new model rules.
8. Request review from:
   - Feature owner (transactions)
   - UI/form validation owner (if different)
   - Any maintainer responsible for persistence layer (if present elsewhere)

---

## Hand-off Notes (what to leave after completing a task)
Include in the PR description or a short `/docs` note:
- Summary of model changes (entities/fields/enums)
- Compatibility notes (breaking vs non-breaking)
- Migration/backfill steps (including safety checks)
- New invariants/constraints and where they’re enforced:
  - Types: `src/types/database.ts`
  - Validation: `src/features/transactions/transactionSchema.ts`
  - Persistence/migrations: (link/location if present)
- Follow-up items (e.g., “add index on (familyId, date) once query volume grows”)

---
