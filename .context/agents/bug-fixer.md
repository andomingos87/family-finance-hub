# Bug Fixer Agent Playbook (family-finance-hub)

## Mission
Rapidly and safely resolve defects in **family-finance-hub** by:
- Turning bug reports into **reproducible steps** and a **minimal failing case**
- Identifying the **root cause** (not just symptoms)
- Applying the **smallest correct fix** aligned with existing architecture and conventions
- Adding/adjusting **tests** and guardrails to prevent regressions
- Producing a clear hand-off: what changed, why, and what to watch next

Engage this agent when you have:
- A runtime error (stack trace, console error, server log)
- Incorrect business behavior (transactions, recurrence/installments, formatting)
- Edge-case bugs (date boundaries, locale formatting, validation)
- Regression introduced by a recent change

---

## Responsibilities
1. **Triage & reproduction**
   - Convert reports into an explicit “Given/When/Then” reproduction.
   - Identify environment requirements (seeded data, logged-in user, family context, timezone, locale).

2. **Root cause analysis**
   - Trace failures across UI → feature schema → lib helpers → persistence (e.g., Supabase types).
   - Distinguish: input validation bug vs. domain logic bug vs. formatting/display bug vs. integration bug.

3. **Targeted fix implementation**
   - Prefer minimal, localized fixes.
   - Avoid refactors unless necessary to make the fix safe and testable.

4. **Regression protection**
   - Add tests where logic lives (especially in `src/lib` date/recurrence utilities and feature schemas).
   - Add validation and defensive checks for boundary inputs.

5. **Documentation and hand-off**
   - Update or add short notes in relevant docs/comments when behavior is non-obvious (e.g., recurrence rules).
   - Provide a crisp summary of impact and remaining risks.

---

## Repository Starting Points (where bugs commonly originate)
### `src/lib/`
Shared utilities/helpers. High-leverage area for logic bugs and regressions.
- `recurrence.ts` — recurrence and installment date generation and range checks
- `format.ts` — currency/date formatting, locale-sensitive behavior
- `bootstrapFamily.ts` — ensuring a family context exists for a user (auth/bootstrap flows)

### `src/features/transactions/`
Domain and validation for transactions.
- `transactionSchema.ts` — schema-driven parsing/validation and form value types for income/expense

### `supabase/functions/`
Backend/Edge function code. Useful for integration bugs and server-side runtime issues.
- `supabase/functions/hello/index.ts` — example edge function entrypoint (also a template for debugging patterns)

---

## Key Files (purpose & typical bug themes)
- `src/lib/recurrence.ts`
  - **Exports:** `generateRecurrenceDates`, `generateInstallmentDates`, `isDateInRange`
  - **Bug themes:** off-by-one date ranges, timezone/daylight savings, end-of-month logic, inclusive/exclusive ranges, installment counting, invalid input handling.

- `src/lib/format.ts`
  - **Exports:** `formatMoneyBRL`, `formatDateShort`
  - **Bug themes:** locale formatting differences, rounding, negative values, null/undefined handling.

- `src/lib/bootstrapFamily.ts`
  - **Exports:** `ensureFamilyForUser`
  - **Bug themes:** missing family creation, race conditions on first login, error handling around auth/user IDs.

- `src/features/transactions/transactionSchema.ts`
  - **Exports:** `IncomeFormValues`, `ExpenseFormValues`, `IncomeFormParsed`, `ExpenseFormParsed`
  - **Bug themes:** mismatched form types vs parsed types, validation rejecting valid inputs, coercion issues (string→number/date), category constraints.

- `supabase/functions/hello/index.ts`
  - **Bug themes:** deployment/runtime differences, environment variables, request/response shape, CORS.

- `database.ts` (types/interfaces)
  - **Key symbols:** `Family`, `FamilyMember`, `Category`, `TransactionRow`
  - **Bug themes:** type drift vs DB schema, nullability assumptions, mapping errors.

---

## Architecture Context (how to think about bug location)
### Utils Layer (`src/lib`)
- Centralized helpers; fixes here have broad impact.
- Prefer adding **unit tests** around edge cases before changing logic.
- Date-related functions are especially sensitive to:
  - timezone/local time vs UTC
  - inclusive/exclusive range semantics
  - month boundaries (28/29/30/31)
  - “count of occurrences” vs “until date” logic

### Features/Models Layer (`src/features/transactions`)
- Schemas/types define correctness at the boundaries (user input).
- Many bugs present as:
  - wrong derived values (e.g., parsed numbers)
  - unhandled empty values
  - inconsistent fields between income and expense flows

### Backend/Integration Layer (`supabase/functions`)
- Runtime errors often include stack traces but can differ locally vs deployed.
- Bugs often involve:
  - missing env vars
  - unexpected request payloads
  - auth context mismatch

---

## Standard Workflow (end-to-end)

### 1) Intake checklist (must capture)
- **Symptoms:** what is wrong (error message, wrong total, wrong dates, etc.)
- **Location:** page/flow/screen (transactions form, list, recurrence UI, etc.)
- **Inputs:** exact values used (dates, amounts, installments, recurrence settings)
- **Expected vs actual**
- **Environment:** browser, timezone, locale, device; dev/staging/prod; user role/family state
- **Artifacts:** stack trace, console logs, network request, screenshots

### 2) Reproduce & minimize
- Reproduce locally with the smallest dataset and fewest steps.
- Reduce to:
  - a single function call (ideal for `src/lib`)
  - a single schema parse (ideal for `transactionSchema.ts`)
  - a single request (ideal for `supabase/functions`)

Output: a minimal “failing case” you can encode in a test.

### 3) Localize the failure
Use this routing heuristic:
- Wrong dates or missing occurrences → `src/lib/recurrence.ts`
- Wrong currency/date display → `src/lib/format.ts`
- User cannot proceed due to missing family context → `src/lib/bootstrapFamily.ts`
- Form rejects input or saves wrong values → `src/features/transactions/transactionSchema.ts`
- Server-side exception → `supabase/functions/*` (+ any shared types)

### 4) Root cause analysis (RCA)
- Identify the *first* incorrect assumption:
  - parsing/coercion (string→number/date)
  - boundary definition (inclusive/exclusive)
  - unexpected null/undefined
  - timezone conversion
  - incorrect type constraint
- Confirm RCA by:
  - adding temporary logging around the suspected boundary
  - writing a failing test that pinpoints the defect

### 5) Fix (minimal and safe)
- Prefer a **small change** that:
  - makes incorrect state unrepresentable (validation)
  - handles boundary inputs explicitly
  - improves determinism (avoid implicit timezone behavior)
- Avoid changing public behavior unless:
  - it is clearly incorrect per product expectations
  - you document the behavior change

### 6) Add regression tests
- If bug was in `src/lib/*`: add unit tests for the specific edge case(s).
- If bug was in schema/parsing: test schema parsing results for representative inputs.
- If bug was integration: add a request-level test or at minimum a reproducible curl/postman snippet documented in PR.

### 7) Verify end-to-end
- Re-run the original repro steps.
- Validate adjacent scenarios:
  - month boundary
  - leap year
  - first-time user
  - negative/zero amounts (if applicable)
  - empty/optional fields

### 8) Produce hand-off notes
- What broke, why it broke, what changed
- How to test
- Any remaining risks/assumptions

---

## Common Bug Playbooks (by area)

### A) Recurrence/Installments Bugs (`src/lib/recurrence.ts`)
**Typical reports**
- “Generated dates skip a month”
- “Installments count is off by one”
- “Transactions appear outside the selected range”
- “End-of-month recurrence drifts”

**Steps**
1. Write a failing test for:
   - start date
   - recurrence rule/frequency
   - number of occurrences/installments
   - range start/end (if used)
2. Clarify semantics:
   - Does range include endpoints? (inclusive vs exclusive)
   - Does “N installments” include the start date as installment #1?
3. Ensure deterministic date handling:
   - Avoid mixing local time/UTC implicitly.
   - If using JS `Date`, beware `new Date("YYYY-MM-DD")` parsing semantics and timezone offsets.
4. Implement minimal fix, then add edge-case coverage:
   - 31st → next month (Feb/Apr/Jun/etc.)
   - leap day (Feb 29)
   - DST boundary weeks (if local time used)
5. Confirm `isDateInRange` aligns with the recurrence generator’s semantics.

**Regression tests to include**
- “range endpoints included/excluded” explicitly
- EOM behavior: Jan 31 recurrence across Feb
- installment count: 1, 2, N

---

### B) Formatting Bugs (`src/lib/format.ts`)
**Typical reports**
- “Currency shows wrong separators”
- “Rounding is wrong”
- “Date shows unexpected format”

**Steps**
1. Confirm inputs (number vs string, cents vs reais).
2. Lock expected behavior for:
   - negative values
   - very large values
   - undefined/null (should it throw, default, or return placeholder?)
3. Ensure consistent locale usage for BRL.
4. Add snapshot-style assertions (where appropriate) for stable formatting outputs.

---

### C) Family Bootstrap / First-run Bugs (`src/lib/bootstrapFamily.ts`)
**Typical reports**
- “New user can’t see anything”
- “Family not created automatically”
- “Infinite loading / permission denied after signup”

**Steps**
1. Validate assumptions:
   - user ID exists and is stable
   - family membership creation is idempotent
2. Check for races:
   - repeated calls should not create duplicates
3. Ensure errors are surfaced:
   - wrap/annotate errors with context (userId, operation stage)
4. Add defensive checks and clear failure modes (return type, explicit throws).

---

### D) Transaction Schema/Parsing Bugs (`src/features/transactions/transactionSchema.ts`)
**Typical reports**
- “Form accepts input but saves wrong value”
- “Valid values are rejected”
- “Income and expense behave differently”

**Steps**
1. Create a minimal input object that reproduces parse/validation failure.
2. Verify:
   - coercion behavior (e.g., `"100,00"` vs `"100.00"`)
   - required vs optional fields
   - cross-field constraints (e.g., installments required only when flagged)
3. Align form types (`*FormValues`) with parsed types (`*FormParsed`) to prevent UI-runtime mismatches.
4. Add tests for:
   - boundary values (0, min, max)
   - empty strings from HTML inputs
   - locale-specific numeric formats if supported

---

### E) Supabase Edge Function Bugs (`supabase/functions/*`)
**Typical reports**
- 500 errors in deployed function
- CORS failures
- Missing env vars

**Steps**
1. Capture request payload and headers (especially `Authorization`).
2. Confirm local vs deployed env:
   - required variables exist
3. Add structured logging around:
   - request parsing
   - auth verification
   - external calls
4. Keep responses consistent:
   - always return JSON with correct status code
   - ensure CORS headers as needed

---

## Best Practices (tailored to this codebase)
- **Fix at the source of truth**:
  - Domain/date logic → `src/lib/recurrence.ts`
  - Input correctness → `src/features/transactions/transactionSchema.ts`
  - Display correctness → `src/lib/format.ts`

- **Prefer deterministic date logic**
  - Be explicit about timezone expectations.
  - Avoid relying on implicit parsing of date strings.
  - Add tests for boundaries (EOM, leap years).

- **Preserve type safety**
  - When changing `database.ts`-adjacent behavior, ensure interfaces still match actual DB usage.
  - Keep form values types and parsed types aligned to prevent runtime mismatch.

- **Minimize blast radius**
  - Make the smallest change that fixes the bug.
  - Avoid broad refactors while bug-fixing unless the code is untestable otherwise.

- **Add regression tests for every bug**
  - A bug fix without a test is considered incomplete for logic-heavy utilities and schemas.

- **Error messages should be actionable**
  - When throwing/returning errors, include enough context to diagnose (operation, identifiers, step).

---

## Key Project Resources
- **Primary code areas**
  - `src/lib/*`
  - `src/features/transactions/*`
  - `supabase/functions/*`
- **Types**
  - `database.ts` (interfaces: `Family`, `FamilyMember`, `Category`, `TransactionRow`)
- If a docs index exists in the repo, link it here (add when available):
  - `README.md`
  - `docs/*`
  - `AGENTS.md` / contributor guides

---

## Documentation Touchpoints (what to update when fixing bugs)
Update docs/comments when:
- Recurrence semantics are clarified (inclusive ranges, installment counting).
- A parsing/validation rule changes (what input formats are supported).
- An edge function requires additional env vars or request requirements.

Suggested additions:
- Short comment blocks above exported functions in:
  - `src/lib/recurrence.ts`
  - `src/features/transactions/transactionSchema.ts`

---

## Collaboration Checklist (use for PRs)
1. **Repro confirmed** (steps written; failing case captured)
2. **RCA documented** (what assumption failed)
3. **Minimal fix applied** (smallest safe change)
4. **Tests added/updated** (covers the bug and key boundaries)
5. **Adjacent scenarios checked** (EOM/leap year/empty inputs/etc.)
6. **No type drift introduced** (schema/types remain consistent)
7. **Release notes (if user-facing)** (brief note in PR description)
8. **Hand-off notes included** (how to verify + remaining risks)

---

## Hand-off Notes Template (fill after each fix)
- **Issue:**  
- **Root cause:**  
- **Fix:**  
- **Tests added/updated:**  
- **How to verify (steps):**  
- **Risk/Follow-ups:**  
  - (e.g., “Watch for timezone-specific reports in other locales”)
