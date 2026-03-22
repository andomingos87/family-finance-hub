## Testing Strategy

This project maintains quality through a layered testing approach (unit → integration → E2E) supported by consistent conventions, automation in CI, and merge-time quality gates.

Primary goals:

- **Protect core business logic** in `src/lib` and `src/features` (formatting, recurrence, transaction building, schema parsing).
- **Prevent regressions in hooks and state** in `src/hooks` and contexts in `src/contexts` (e.g., auth, data fetching/mutations).
- **Keep UI behavior stable** for pages and components in `src/pages`, `src/components`, and layouts in `src/layouts`.
- **Shift-left on correctness**: fast unit tests run frequently (local + CI), heavier tests run on demand or in CI.
- **Make failures actionable**: tests should assert user-visible behavior or stable public APIs, not implementation details.

General principles:

- Prefer **pure-function unit tests** for modules like:
  - `src/lib/recurrence.ts` (`generateRecurrenceDates`, `generateInstallmentDates`, `isDateInRange`)
  - `src/lib/format.ts` (`formatMoneyBRL`, `formatDateShort`)
  - `src/features/transactions/buildTransactionInserts.ts` (`buildTransactionRows`)
- Prefer **integration tests** for hooks that coordinate multiple concerns (fetching, caching, auth, mutations), e.g. `useTransactions`, `useCategories`.
- Prefer **E2E tests** for critical journeys across pages:
  - Login (`LoginPage`)
  - Creating transactions (`TransactionEntryPage`)
  - Dashboard filtering/sorting (`DashboardPage`, `TransactionList`)
- Keep tests deterministic:
  - Freeze time when asserting dates/recurrence logic.
  - Avoid real network calls in unit/integration; stub or mock at the boundary.
  - Avoid relying on locale/timezone defaults; set them explicitly in test setup when relevant.

For developer workflow expectations and CI behavior, see: [development-workflow.md](./development-workflow.md).

---

## Test Types

- **Unit**
  - **Framework**: Jest or Vitest (project standard; see `package.json` scripts to confirm the active runner).
  - **DOM utilities (if applicable)**: React Testing Library for component-level unit tests.
  - **File naming**
    - `*.test.ts` / `*.test.tsx` (preferred)
    - `*.spec.ts` / `*.spec.tsx` (acceptable if already used)
  - **Location**
    - Co-located next to source files (preferred), e.g. `src/lib/recurrence.test.ts`
    - Or under `src/**/__tests__/**`
  - **Tooling**
    - TypeScript support in the test runner
    - Coverage via `--coverage`
    - Optional: `@testing-library/jest-dom` for DOM matchers

- **Integration**
  - **Framework**: Same runner as unit tests (Jest/Vitest), plus React Testing Library where UI is involved.
  - **Scope**
    - Hooks + context interaction (e.g., `AuthProvider` + `useAuth`)
    - Data hooks coordination (e.g., `useTransactions` with mocked API client/storage)
    - Feature orchestration (e.g., form schema parsing + insert building)
  - **File naming**
    - `*.integration.test.ts` / `*.integration.test.tsx` (preferred for clarity)
    - Or `*.test.ts(x)` with a `describe('integration', ...)` block
  - **Tooling**
    - Mock Service Worker (MSW) recommended if integration tests simulate HTTP at the boundary
    - Test utilities for providers (render wrappers for contexts)

- **E2E**
  - **Framework**: Playwright or Cypress (project standard; check `package.json` scripts to confirm).
  - **Scope**
    - Full app flows in a real browser
    - Auth flow, transaction creation, category management, dashboard rendering
  - **File naming**
    - `e2e/**/*.spec.ts` (common Playwright convention)
    - Or `cypress/e2e/**/*.cy.ts` (common Cypress convention)
  - **Tooling**
    - Dedicated test environment configuration (`.env.e2e` or equivalent)
    - Seeded test data (recommended) and cleanup strategy (required)
    - Headless mode in CI; headed mode available locally for debugging

---

## Running Tests

> Note: command names depend on the scripts defined in `package.json`. Use the closest matching commands below; keep the conventions consistent across the team.

- **All tests**
  ```bash
  npm run test
  ```

- **Watch mode (local development)**
  ```bash
  npm run test -- --watch
  ```

- **Coverage**
  ```bash
  npm run test -- --coverage
  ```

- **Run a single test file**
  ```bash
  npm run test -- src/lib/recurrence.test.ts
  ```

- **Run tests matching a name/pattern**
  ```bash
  npm run test -- -t "generateRecurrenceDates"
  ```

- **Integration tests only (if separated by pattern)**
  ```bash
  npm run test -- --runInBand --testPathPattern=integration
  ```

- **E2E (if configured)**
  ```bash
  npm run test:e2e
  ```

- **E2E headed (debugging)**
  ```bash
  npm run test:e2e -- --headed
  ```

---

## Quality Gates

- **Minimum coverage expectations**
  - **Global** (baseline):
    - Lines: **≥ 80%**
    - Branches: **≥ 75%**
    - Functions: **≥ 80%**
    - Statements: **≥ 80%**
  - **Critical modules (stricter target)**:
    - `src/lib/**`: aim for **≥ 90%** lines/branches (date and money utilities are high-risk for subtle regressions)
    - `src/features/transactions/**`: aim for **≥ 90%** lines/branches (transaction building/parsing is core behavior)
  - **Pragmatic exemptions**
    - Generated files, type-only modules, and UI-only “wiring” modules may be excluded from strict targets if justified and documented.

- **Linting and formatting (required before merge)**
  - Lint must pass:
    ```bash
    npm run lint
    ```
  - Formatting must be clean (choose the matching script):
    ```bash
    npm run format:check
    # or
    npm run format
    ```
  - Type-check must pass:
    ```bash
    npm run typecheck
    ```

- **PR/merge expectations**
  - New features must include tests at the appropriate level (unit or integration at minimum).
  - Bug fixes must include a regression test reproducing the issue.
  - CI must be green: tests, coverage (when enforced), lint, format, and typecheck.

---

## Troubleshooting

Flaky or failing tests typically fall into a few categories:

- **Date/time and timezone issues**
  - Recurrence and installment logic is sensitive to locale/timezone. If a test fails only on CI:
    - Freeze time in tests (fake timers) and set a consistent timezone in the runner setup.
    - Avoid asserting against `Date.toString()`; assert against ISO strings or explicit `yyyy-mm-dd` values.
  - Pay special attention to:
    - `src/lib/recurrence.ts` (`generateRecurrenceDates`, `generateInstallmentDates`)

- **Async/react state updates**
  - If React component or hook tests intermittently fail:
    - Ensure you `await` async user interactions and state updates.
    - Use `findBy*` queries (async) rather than `getBy*` when the UI updates after effects.

- **Network/data boundary leaks**
  - Unit/integration tests should not hit real services.
    - Mock the API client layer or use MSW.
    - Ensure tests clean up mocks between cases to avoid cross-test contamination.

- **Long-running suites**
  - If test runs are slow:
    - Prefer unit tests for pure logic (`src/lib`, `src/features`) and keep integration tests focused.
    - Run with pattern targeting locally (`-t`, file path).
    - Consider running integration tests serially only when required (some runners support `--runInBand`).

---

## Related Resources

- [development-workflow.md](./development-workflow.md)
