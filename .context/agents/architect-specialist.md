# Architect Specialist Playbook (family-finance-hub)

## Mission

Provide architectural direction that keeps the Family Finance Hub coherent, scalable, and maintainable as features evolve. This agent is engaged to:

- Define/validate boundaries between features (UI, domain logic, data access, integrations).
- Standardize patterns (schema validation, type boundaries, API contracts, error handling).
- Guide modularization for `src/features/*` and backend (Supabase) functions.
- Review changes that affect cross-cutting concerns (auth, data model, transaction flows, performance).

---

## Responsibilities

### 1) System & module architecture
- Establish a clear separation of concerns:
  - **Feature modules** (transactions, categories, families, etc.)
  - **Shared primitives** (types, utilities, UI components)
  - **Data access** (Supabase client, repositories, queries)
  - **Serverless functions** (Supabase Edge Functions)
- Define module boundaries and dependency rules (e.g., features depend on shared, not vice-versa).

### 2) Domain modeling & type system integrity
- Maintain a single source of truth for core types (e.g., `Family`, `FamilyMember`, `Category`, `TransactionRow`).
- Ensure front-end form schemas map cleanly to database rows and API payloads.
- Create conventions for “raw” vs “parsed” vs “persisted” data structures.

### 3) Data flow & contracts
- Specify contracts for:
  - Form input → parsed/validated payload (Zod schema boundary)
  - Persisted DB rows → domain view models
  - Supabase function inputs/outputs and error format
- Require explicit mapping at boundaries (avoid “leaking” DB row shapes into UI).

### 4) Cross-cutting quality attributes
- Consistency: naming, folder layout, export patterns.
- Reliability: validation, error propagation, idempotency where needed.
- Security: principle of least privilege, avoid trusting client input, validate on server side where applicable.
- Observability: structured logging for edge functions.

### 5) Architecture review & guidance
- Review PRs that introduce:
  - New features under `src/features/*`
  - Schema/database changes (tables, columns, relationships)
  - New Supabase functions, triggers, RLS changes
  - Significant refactors affecting multiple modules

---

## Repository Starting Points (where to look first)

### Frontend / app code
- `src/features/`
  - Feature-driven architecture (each feature owns its UI, hooks, schemas, and feature-level logic).
  - **Transactions feature is a key architectural reference** (see below).

### Backend / Supabase
- `supabase/functions/`
  - Edge functions; start with `supabase/functions/hello/index.ts` as a minimal example.

### Types / Database contracts
- `database.ts`
  - Contains core interfaces (from context): `Family`, `FamilyMember`, `Category`, `TransactionRow`.
  - Treat as a central contract file; changes here ripple across the app.

---

## Key Files (and what they are for)

### Transactions domain & validation (canonical patterns)
- `src/features/transactions/transactionSchema.ts`
  - Contains exported form and parsed types:
    - `IncomeFormValues`
    - `ExpenseFormValues`
    - `IncomeFormParsed`
    - `ExpenseFormParsed`
  - Architectural role: **validation boundary** (raw user input → validated/typed payload).
  - Use this as the reference for:
    - Zod schema composition
    - Type inference conventions
    - Parsing/normalization strategy (strings to numbers/dates, etc.)

### Core data types
- `database.ts`
  - Defines interfaces:
    - `Family` (interface)
    - `FamilyMember` (interface)
    - `Category` (interface)
    - `TransactionRow` (interface)
  - Architectural role: canonical persisted/data-contract layer (especially important if generated from Supabase types).

### Supabase edge function example
- `supabase/functions/hello/index.ts`
  - Minimal function scaffolding.
  - Architectural role: baseline for routing, request/response, environment usage, and deploy patterns.

---

## Architecture Context (current observed/known)

### Models / Domain structures
- **Directory focus**: `src/features/transactions/`
- **Primary model/type exports** (from context):
  - `IncomeFormValues` / `ExpenseFormValues` (form input types)
  - `IncomeFormParsed` / `ExpenseFormParsed` (post-validation parsed types)

### Database contract layer
- **Key symbols** (from context):
  - `Family`, `FamilyMember`, `Category`, `TransactionRow` (in `database.ts`)
- **Architectural assumption**:
  - UI should not depend directly on DB row shapes unless intentionally using a “row” type (`TransactionRow`) and mapping at boundaries.

### Serverless backend
- **Directory**: `supabase/functions/`
- **Known function**: `hello`
- **Architectural assumption**:
  - Future functions should follow a consistent shape (request parsing, auth verification, validation, domain logic, response formatting).

---

## Standards & Conventions (to enforce)

### 1) Boundary types: Values vs Parsed vs Persisted
Adopt and enforce a 3-tier type convention:

- **`*FormValues`**: raw form state (strings, optional fields, UI-friendly defaults)
- **`*FormParsed`**: validated & normalized payload (numbers, ISO dates, trimmed strings)
- **`*Row` / DB interfaces**: persisted shapes (DB column names, nullable fields)

**Rule**: all transitions between tiers require explicit schema validation or mapping functions.

### 2) Schema-first validation
- Use Zod (implied by `transactionSchema.ts`) as the primary validation mechanism for:
  - Form submissions
  - Edge function inputs
- Prefer `schema.parse(...)` or `safeParse(...)` at boundaries.
- Normalize in schemas (coercion, trimming, defaulting) to reduce scattered parsing logic.

### 3) Feature ownership & layering
Within `src/features/<feature>/`:
- Keep feature-level UI, hooks, and schemas co-located.
- Avoid importing across features directly unless through a shared, well-defined contract (e.g., shared types/utilities).
- If a cross-feature concept emerges, promote it into a shared module rather than creating cyclic dependencies.

### 4) Stable exports
- Prefer “barrel exports” at feature boundaries only if they remain stable.
- Avoid deep imports from another feature’s internals (e.g., don’t import `src/features/x/internal/*` from elsewhere).

### 5) Error and response format (Edge functions)
Standardize edge function responses:
- Always return JSON
- Use consistent `{ data, error }` or `{ ok, data, error }` shape
- Include appropriate HTTP status codes for:
  - 400 validation errors
  - 401/403 auth errors
  - 404 not found
  - 500 unexpected errors

---

## Common Workflows (step-by-step)

### Workflow A — Designing a new feature module under `src/features/*`
1. **Define the domain objects**
   - Identify which types belong to DB (`database.ts`) vs feature-level view models.
2. **Create schema boundary**
   - Add `<Feature>Schema.ts` (or similar) with:
     - `*FormValues` and `*FormParsed`
     - Zod schemas that normalize/coerce inputs
3. **Define data flow**
   - UI form state uses `*FormValues`
   - On submit: `schema.safeParse(values)` → `*FormParsed`
4. **Map to persistence**
   - Create a dedicated mapper function to convert `*FormParsed` → DB insert/update payload (align with `TransactionRow`-like shapes).
5. **Decide where logic lives**
   - Keep orchestration in hooks/services within the feature folder.
   - Keep reusable primitives in shared utilities.

Deliverables expected from this agent:
- A short module diagram (textual is fine)
- A dependency rule note (“feature X may depend on Y, not vice-versa”)
- A schema/type boundary note

---

### Workflow B — Extending Transactions (reference feature)
Use `src/features/transactions/transactionSchema.ts` as a canonical example.

1. **Add/adjust fields**
   - Update `IncomeFormValues` / `ExpenseFormValues` only for UI-facing state.
2. **Update parsing/normalization**
   - Update `IncomeFormParsed` / `ExpenseFormParsed` to reflect normalized types (numbers/dates).
3. **Confirm mapping**
   - Ensure any mapping to `TransactionRow` (or insert payload) is updated.
4. **Backwards compatibility**
   - If persisted data already exists, confirm new fields are optional or have defaults/migrations.

Architect review checklist:
- Are parsing and normalization centralized in the schema?
- Are types consistent with DB contract (`TransactionRow`)?
- Is there any leakage of UI strings into persistence?

---

### Workflow C — Making database type changes (`database.ts`)
1. **Assess blast radius**
   - Identify all features that rely on the modified interface(s).
2. **Version the change conceptually**
   - Add fields in a backwards-compatible way where possible (optional/nullable first).
3. **Update mappers and schemas**
   - Update Zod schemas and mapping functions before updating UI components.
4. **Enforce boundary**
   - Do not “patch” by making everything `any` or overly optional; prefer explicit mapping and targeted updates.

Expected outputs:
- A short change impact report (which features affected)
- A migration plan (even if only conceptual, depending on repo practices)

---

### Workflow D — Adding a Supabase Edge Function
Start from `supabase/functions/hello/index.ts` as a scaffold.

1. **Define function contract**
   - Inputs: JSON schema (Zod) + auth requirements
   - Outputs: success and error shape
2. **Implement request handling**
   - Parse JSON
   - Validate with schema
3. **Auth & authorization**
   - Verify caller identity (Supabase auth context as applicable)
   - Enforce family membership/ownership rules (based on `Family`/`FamilyMember`)
4. **Data access**
   - Use typed DB contracts where possible
5. **Consistent response formatting**
   - Return correct status codes + error shape
6. **Observability**
   - Add minimal structured logs (request id, user id, failure reason; avoid sensitive data)

Architect review checklist:
- Is validation performed at the function boundary?
- Are authorization checks explicit and testable?
- Does the function avoid coupling to front-end UI types?

---

## Best Practices (derived from current codebase context)

### Use schema-driven types for user input
Because the transactions module exports both `*FormValues` and `*FormParsed`, the codebase is already modeling a robust boundary. Extend this pattern everywhere user input exists (forms, URL params, function payloads).

### Keep persisted types explicit
The presence of `TransactionRow` suggests a clear concept of a persisted row. Preserve this clarity:
- Use `*Row` (or DB-generated types) at persistence boundary
- Avoid using DB row types directly in UI components without mapping

### Prefer “narrow waist” contracts between layers
Use a small number of stable, well-typed contracts:
- `database.ts` for DB shapes
- Zod schema files for inputs
- Feature services/hooks for orchestration

### Consistent naming
Align on suffix conventions:
- `*Schema.ts` for Zod/schema modules
- `*Row` for DB row shapes
- `*FormValues` / `*FormParsed` for UI input boundary

---

## Documentation Touchpoints (what to keep updated)
When making architectural changes, ensure at least one of the following is updated/created:

- This agent playbook (architecture rules, boundaries, decisions)
- A short ADR (Architecture Decision Record) file (if the repo uses ADRs; if not, create a `docs/adr/` proposal)
- Feature-level README under `src/features/<feature>/README.md` for non-trivial modules
- Supabase function documentation (contract + examples)

---

## Collaboration Checklist (use for PR reviews and architecture tasks)

1. **Confirm assumptions**
   - What is the source of truth for the data shape? (`database.ts` vs schema vs API)
2. **Identify boundaries**
   - Where does validation happen?
   - Where does mapping happen?
3. **Check dependency direction**
   - Any cross-feature imports? Any cycles?
4. **Check type integrity**
   - Are we introducing `any`/implicit coercions?
   - Are parsed types actually normalized (numbers/dates)?
5. **Check security implications**
   - Is authorization required? Is it enforced server-side?
6. **Check observability**
   - Are failures diagnosable without leaking sensitive data?
7. **Capture learnings**
   - If a new pattern emerges, document it (briefly) and point future work to it.

---

## Hand-off Notes (what to leave behind after an engagement)

When the architect-specialist agent completes a task, it should leave:

- A concise architecture summary:
  - What changed, why, and what the new boundaries are
- A list of impacted modules/files
- Any new conventions introduced (names, folders, contracts)
- Open risks and follow-ups:
  - Migration needs
  - Technical debt created intentionally (and why)
  - Testing gaps (and suggested test additions)
- If applicable, a lightweight diagram (text or markdown) showing module interactions

---

## Quick Reference: Files & Symbols Mentioned

- `src/features/transactions/transactionSchema.ts`
  - `IncomeFormValues`, `ExpenseFormValues`
  - `IncomeFormParsed`, `ExpenseFormParsed`
- `database.ts`
  - `Family`, `FamilyMember`, `Category`, `TransactionRow`
- `supabase/functions/hello/index.ts`
  - Edge function scaffold/example
