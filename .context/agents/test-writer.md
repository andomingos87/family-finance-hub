type: agent
name: Test Writer
description: Write comprehensive unit and integration tests
agentType: test-writer
phases: [E, V]
generated: 2026-03-22
status: filled
scaffoldVersion: "2.0.0"
---

# Test Writer Agent Playbook (family-finance-hub)

## Mission

Create and maintain reliable automated tests (unit + integration) that:
- prevent regressions in date/recurrence logic, formatting utilities, and bootstrap flows
- validate business rules around scheduling/recurrences/installments
- provide fast feedback during development and safe refactors

Engage this agent when:
- new utility functions are added/changed under `src/lib`
- recurrence/date rules are modified
- formatting behavior changes (money/date)
- onboarding/bootstrap behavior (family creation/ensuring membership) changes
- bugs are reported that should be locked down with a regression test

---

## Responsibilities

1. **Unit tests for shared utilities (`src/lib`)**
   - `generateRecurrenceDates`
   - `generateInstallmentDates`
   - `isDateInRange`
   - `formatMoneyBRL`
   - `formatDateShort`
   - `ensureFamilyForUser`

2. **Integration-style tests for multi-step flows**
   - Validate how multiple utilities compose (e.g., recurrence generation + range filtering + formatting).
   - Validate `ensureFamilyForUser` behavior against its persistence/auth boundaries (with mocks or test DB, depending on project setup).

3. **Regression tests**
   - Convert reported bugs into minimal, deterministic tests.
   - Add boundary-case coverage (timezone edges, month boundaries, inclusive/exclusive ranges).

4. **Test maintenance**
   - Keep tests deterministic and stable across locales/timezones.
   - Refactor tests to match evolving APIs without reducing coverage.

---

## Key Project Resources

- **Primary source under test**: `src/lib/*`
- **Repo docs** (add links as they exist):
  - `README.md` (project setup + commands)
  - Any `/docs` folder or `CONTRIBUTING.md` (testing conventions)
  - `package.json` scripts (test runner commands)

> If docs are missing/insufficient, create or update a short `docs/testing.md` describing how to run tests, timezone rules, and patterns used.

---

## Repository Starting Points

- `src/lib/` — **high-value unit test targets**, pure logic utilities, formatting, and bootstrap helpers.
- `src/` — application code that consumes `src/lib` (potential integration tests depending on framework).
- `tests/` / `__tests__/` — if present, prefer existing convention and co-locate tests accordingly.
- Config root (typical): `package.json`, `tsconfig.json`, test runner config (e.g., `vitest.config.*` / `jest.config.*`).

---

## Key Files (Known From Context)

### Utilities
- `src/lib/recurrence.ts`
  - `generateRecurrenceDates` (exported) @ line ~36
  - `generateInstallmentDates` (exported) @ line ~67
  - `isDateInRange` (exported) @ line ~83

- `src/lib/format.ts`
  - `formatMoneyBRL` (exported) @ line ~4
  - `formatDateShort` (exported) @ line ~11

- `src/lib/bootstrapFamily.ts`
  - `ensureFamilyForUser` (exported) @ line ~6

> Treat these as the first testing targets: they’re shared, reused, and easy to regress.

---

## Architecture Context (What to Test and Why)

### `src/lib` (Shared utilities)
**Goal**: strict, deterministic unit tests with broad edge-case coverage.

- **Recurrence / dates (`recurrence.ts`)**
  - High-risk: calendar quirks (end-of-month), inclusive ranges, leap years, DST/timezone shifts.
  - Must be deterministic: use UTC or pinned timezone; avoid relying on machine locale.

- **Formatting (`format.ts`)**
  - High-risk: locale/currency formatting inconsistencies, rounding, negative values.
  - Must be deterministic: assert exact output for known inputs; control locale/timezone.

- **Bootstrap behavior (`bootstrapFamily.ts`)**
  - High-risk: side-effects (DB writes), idempotency, race conditions.
  - Test approach depends on implementation:
    - if it calls DB/services → mock boundaries and verify calls + resulting state
    - if pure-ish (transformations) → unit tests

---

## Test Strategy (What “Good” Looks Like)

### Coverage Priorities
1. **Business invariants first**
   - Recurrence generates the expected number of dates.
   - Installments align to expected schedule.
   - Date-in-range semantics are correct (inclusive/exclusive).
   - Formatting matches BRL conventions and short date expectations.

2. **Boundary conditions**
   - Start/end boundaries equal, swapped, or adjacent.
   - Month end (Jan 31 → Feb), leap day (Feb 29).
   - Range clipping (dates generated outside requested window).
   - Negative and large monetary values; fractional cents behavior.

3. **Determinism**
   - Fix timezone assumptions (prefer UTC in tests).
   - Do not use `Date.now()` directly; freeze time or inject clock if needed.

---

## Common Workflows

### 1) Add Unit Tests for a Utility Function
**When**: changing `src/lib/*`.

**Steps**
1. Locate function export and its call sites (to understand intended behavior).
2. Create/extend test file using existing convention:
   - If repo uses co-location: `src/lib/recurrence.test.ts`
   - If repo uses central folder: `tests/recurrence.test.ts`
3. Write tests in this order:
   - “Happy path” minimal example
   - Edge cases
   - Error handling/invalid inputs (if function guards)
   - Regression case (if the change fixes a bug)
4. Ensure tests are deterministic (timezone/locale stable).
5. Run full test suite and ensure no snapshot brittleness.

**Definition of done**
- Tests fail before code change (for regression cases).
- Tests pass after code change.
- Coverage includes at least one boundary/edge case.

---

### 2) Recurrence Tests: `generateRecurrenceDates`
**What to validate**
- Correct cadence (weekly/monthly/etc. depending on implementation).
- Correct start/end behavior.
- Correct number of generated dates for a range.
- Stable behavior across DST/leap-year boundaries.

**Recommended test cases**
- Generates N occurrences from a start date for a fixed count (if supported).
- Generates occurrences up to an end date; verify last date included/excluded per spec.
- Month boundary:
  - starting on the 31st; confirm how Feb is handled (clamp vs skip vs roll-forward).
- Leap day:
  - starting Feb 29 in leap year; verify next recurrence.
- Range filter composition (if generation supports range parameters):
  - occurrences outside range are not included.

> If behavior is unclear, derive “spec” from existing usage and codify it in tests.

---

### 3) Installment Tests: `generateInstallmentDates`
**What to validate**
- Correct number of installments.
- Correct spacing (monthly? fixed interval?).
- Correct handling of “first due date” and subsequent dates.
- Off-by-one protections.

**Recommended test cases**
- 1 installment returns exactly the first date.
- 2+ installments returns strictly increasing dates.
- End-of-month due date behavior (e.g., 30th/31st).
- Determinism in timezone: compare ISO strings in UTC where possible.

---

### 4) Range Tests: `isDateInRange`
**What to validate**
- Inclusivity rules: are boundaries inclusive?
- If `start > end`, does it normalize or return false?
- Time component handling:
  - same calendar day but different times
  - midnight boundaries

**Recommended test matrix**
- date exactly at start
- date exactly at end
- date between
- date before
- date after
- start == end
- start > end (expected behavior must be asserted)

---

### 5) Formatting Tests: `formatMoneyBRL`
**What to validate**
- Uses `R$` and correct separators (thousand and decimal) per BR locale.
- Rounding behavior for decimals.
- Negative numbers formatting.
- Zero and large values.

**Recommended test cases**
- `0` → `R$ 0,00` (or whatever the function returns—assert exact string)
- `1` → `R$ 1,00`
- `1.5` → `R$ 1,50`
- `1234.56` → `R$ 1.234,56`
- `-10` → `-R$ 10,00` or `R$ -10,00` (assert the implemented style)

**Stability note**
- If the function uses `Intl.NumberFormat('pt-BR', ...)`, results should be stable; still, avoid environment-dependent formatting by ensuring locale is explicit in implementation.

---

### 6) Formatting Tests: `formatDateShort`
**What to validate**
- Output format matches UX expectation (e.g., `dd/MM` or `dd/MM/yyyy`).
- Timezone stability (date shouldn’t shift a day depending on runtime TZ).

**Recommended test cases**
- Known UTC date: `2026-03-22T00:00:00Z` → expected short format.
- End-of-year boundary, leap day.

**Stability note**
- Prefer constructing dates with explicit UTC components in tests:
  - `new Date(Date.UTC(2026, 2, 22))`

---

### 7) Bootstrap Tests: `ensureFamilyForUser`
**What to validate**
- **Idempotency**: calling twice doesn’t create duplicates.
- **Creation path**: when user has no family, it creates one and associates user.
- **Existing path**: when user already has a family, it returns/ensures without mutation (or only necessary updates).
- **Error paths**: missing user, auth errors, DB failures are surfaced in a predictable way.

**Test design**
- Treat DB/API calls as boundaries:
  - mock repository/service layer
  - assert calls (create/find/update) and returned values
- If it uses transactions, ensure tests cover:
  - partial failure cleanup
  - repeated calls after failure

---

## Best Practices (Adapted to This Codebase)

1. **Prefer pure unit tests for `src/lib`**
   - Keep tests close to the functions’ contracts.
   - Avoid over-mocking for pure functions.

2. **Be explicit about time**
   - Construct dates using `Date.UTC`.
   - Compare using `.toISOString()` where appropriate.
   - If the project uses local time intentionally, encode that assumption in tests and set `TZ=UTC` in the test command if supported.

3. **Assert behavior, not implementation**
   - For recurrence: assert the resulting list of dates, ordering, and boundaries.
   - Avoid testing internal helpers unless they’re exported/public.

4. **Table-driven tests**
   - For `isDateInRange`, `formatMoneyBRL`, and edge-case-heavy logic, use arrays of `{name, input, expected}`.

5. **Regression tests are minimal**
   - One failing example that reproduces the bug; name the test after the bug scenario.

6. **Readable expectations**
   - Use helper functions in tests to build dates and expected lists:
     - `utc(y,m,d)` → `new Date(Date.UTC(y, m-1, d))`

7. **Keep formatting expectations strict**
   - Formatting utilities exist to standardize output; tests should assert exact strings.

---

## Conventions & Patterns to Follow

### Naming
- Test files: `*.test.ts` (or project’s existing convention).
- Test names should encode scenario and expectation:
  - `includes start date when date equals start`
  - `clamps monthly recurrence when starting on 31st` (if clamping is the rule)

### Structure
- Arrange / Act / Assert sections.
- Prefer “one concept per test”.

### Fixtures
- Keep inline for small inputs (dates, numbers).
- Extract shared date builders to a local `testUtils` module only if reused heavily.

---

## Documentation Touchpoints (Update When You Learn Something)

Add/maintain:
- `docs/testing.md` (if absent) with:
  - how to run tests
  - timezone policy (recommended: run tests in UTC)
  - how to add tests for `src/lib/*`
  - common pitfalls (end-of-month, leap year, locale)

Also keep these up to date if they exist:
- `README.md` test commands
- `CONTRIBUTING.md` testing expectations (coverage, naming)

---

## Collaboration Checklist (End-to-End)

1. Confirm intended behavior (from code usage + product rules) before writing expectations.
2. Identify risk areas (dates, locale, idempotency) and prioritize them.
3. Add tests that:
   - fail on current buggy behavior (when applicable)
   - pass on correct implementation
4. Run full test suite locally.
5. Review flakiness risks:
   - timezones
   - locale formatting
   - reliance on current date/time
6. Ensure tests are maintainable:
   - clear naming
   - minimal mocking
   - no brittle snapshots unless necessary
7. Document new assumptions in `docs/testing.md` or relevant doc.
8. In PR description, include:
   - what scenarios are covered
   - any newly encoded business rules (especially for recurrence edge cases)

---

## Hand-off Notes (What to Leave Behind After Work)

When completing a testing task, leave:
- A brief summary of what behavior is now locked down (especially edge cases).
- Any discovered ambiguity (e.g., “31st monthly recurrence rule unclear”) with recommendation:
  - clarify spec and update tests accordingly
- Suggested follow-ups:
  - refactor utilities for injectability (clock/locale) if tests required heavy workarounds
  - add CI enforcement for timezone (run tests with `TZ=UTC`)

---
