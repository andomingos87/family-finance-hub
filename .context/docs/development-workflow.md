## Development Workflow

This repository is a TypeScript/React application (Vite-based) organized around feature modules and shared libraries:

- **Pages & routing**: `src/pages` (e.g., `DashboardPage`, `IncomePage`, `ExpensePage`, `TransactionEntryPage`, `CategoriesPage`)
- **Reusable components**: `src/components` (e.g., `TransactionList`)
- **Feature logic**: `src/features/transactions` (schemas and helpers like `buildTransactionRows`)
- **Shared utilities**: `src/lib` (formatting, recurrence, bootstrap helpers)
- **Shared types**: `src/types` (database and domain types)
- **Auth and app shell**: `src/contexts` (`AuthProvider`, `useAuth`), `src/layouts` (`AppLayout`)

Day-to-day process typically follows this loop:

1. **Pick a unit of work** (bug fix, feature slice, refactor) small enough to be reviewed in one PR.
2. **Create a branch** from the default branch and keep it short-lived.
3. **Implement with the existing module boundaries in mind**:
   - Keep business logic close to the feature (`src/features/...`).
   - Prefer shared helpers in `src/lib` only when they’re truly cross-cutting.
   - Use and extend types in `src/types` instead of re-declaring shapes.
4. **Run quality checks locally**:
   - Ensure the app runs (`dev`), builds (`build`), and tests/linting pass (see `tooling.md` and `testing-strategy.md`).
5. **Open a PR early** (draft is fine) if you want feedback on approach or scope.
6. **Keep the PR focused**:
   - Avoid unrelated formatting changes.
   - Split pure refactors from behavioral changes when possible.
7. **Address review comments** with follow-up commits; keep history readable.
8. **Merge** once checks are green and approvals meet the expectations below.

Cross-references:
- Testing expectations and layers: [testing-strategy.md](./testing-strategy.md)
- Tooling, formatting, linting, scripts: [tooling.md](./tooling.md)

---

## Team Skill Runbook (Standard Sequence)

Use this sequence as the default way of working with installed skills. The goal is consistency: each task follows the same quality gates.

### Core skills (high-priority baseline)

- `test-driven-development`
- `test-generation`
- `systematic-debugging`
- `bug-investigation`
- `check-compiler-errors`
- `code-review`
- `pr-review`
- `security-audit`
- `documentation`
- `commit-message`

### Default flow by task type

1. **New feature or behavior change**
   - Start with `test-driven-development` (define expected behavior first).
   - Use `test-generation` to cover new logic (especially `src/features/transactions` and `src/lib`).
   - Run `check-compiler-errors` before opening PR.
   - Finish with `code-review` and `security-audit` for auth/data-sensitive changes.
   - Use `commit-message` when finalizing commits.

2. **Bug fix**
   - Start with `systematic-debugging` to reproduce and isolate root cause.
   - Use `bug-investigation` when failure mode is unclear or cross-cutting.
   - Add regression tests with `test-generation`.
   - Run `check-compiler-errors`, then `code-review` before PR.

3. **PR validation / shipping**
   - Run `pr-review` for scope, readability, and risk checks.
   - Use `security-audit` for changes touching auth, RLS, migrations, or data access.
   - Use `commit-message` to keep history aligned with Conventional Commits.

4. **Docs / onboarding updates**
   - Use `documentation` to keep `README.md` and `.context/docs/*` synchronized with code and scripts.

### Required pre-merge checklist

- `check-compiler-errors` executed.
- Tests updated for behavior changes (feature or bugfix).
- `code-review` completed for all PRs.
- `security-audit` completed for auth/data model/RLS changes.
- `documentation` updated when workflow or scripts changed.

---

## Branching & Releases

- **Branching model**: Trunk-based development
  - The default branch (commonly `main`) represents the latest integrated state.
  - Create short-lived feature branches for changes:
    - `feature/<short-description>`
    - `fix/<short-description>`
    - `chore/<short-description>`
    - `docs/<short-description>`
- **PR size & lifetime**
  - Prefer PRs that can be reviewed in <30–60 minutes.
  - Rebase/merge from `main` frequently to reduce drift (follow team preference).
- **Release cadence**
  - Releases are cut from the default branch when a meaningful set of changes is ready (on-demand rather than a fixed schedule unless your team sets one).
- **Tagging conventions**
  - Use annotated Git tags following Semantic Versioning:
    - `vMAJOR.MINOR.PATCH` (e.g., `v1.4.2`)
  - Optionally use pre-release tags for staging/testing:
    - `v1.4.0-rc.1`
- **Hotfixes**
  - Use `fix/...` branches and prioritize minimal, targeted changes.
  - If release branches are used temporarily for stabilization, keep them short-lived and merge back into `main`.

---

## Local Development

- **Install dependencies**
  ```bash
  npm install
  ```

- **Run the app locally (development server)**
  ```bash
  npm run dev
  ```

- **Build for distribution**
  ```bash
  npm run build
  ```

- **Preview the production build locally**
  ```bash
  npm run preview
  ```

- **Run tests**
  ```bash
  npm test
  ```
  If your repo uses a different test script name, confirm in `package.json` and follow [testing-strategy.md](./testing-strategy.md).

- **Lint / typecheck / formatting**
  ```bash
  npm run lint
  npm run typecheck
  npm run format
  ```
  Script names vary by repo—use `package.json` as the source of truth and see [tooling.md](./tooling.md) for the expected toolchain.

- **Common dev notes (codebase-specific)**
  - Auth is centralized in `src/contexts/AuthProvider.tsx` and accessed via `src/hooks/useAuth.ts`.
  - Transaction input/validation and insert-row generation live in `src/features/transactions`:
    - schema/parsed types: `transactionSchema.ts`
    - row creation: `buildTransactionInserts.ts` (`buildTransactionRows`)
  - Shared helpers:
    - money/date formatting: `src/lib/format.ts` (`formatMoneyBRL`, `formatDateShort`)
    - recurrence calculation: `src/lib/recurrence.ts` (`generateRecurrenceDates`, `generateInstallmentDates`)

---

## Code Review Expectations

Code review is required for all changes merged into the default branch. Reviews should focus on correctness, maintainability, and alignment with established patterns in this repository.

What reviewers will typically check:

- **Correctness & product behavior**
  - Feature works as described; edge cases considered (dates, recurrence, currency formatting, status transitions).
  - No unintended changes to existing flows (e.g., transaction listing/sorting/filtering in `TransactionList`).
- **Type safety & schema alignment**
  - Prefer existing types in `src/types/database.ts` and feature schema types from `src/features/transactions/transactionSchema.ts`.
  - Avoid `any`; ensure inferred types remain understandable.
- **Architecture & boundaries**
  - UI concerns stay in `src/pages`/`src/components`.
  - Business rules stay in `src/features/...` and shared utilities in `src/lib` only when reused.
  - Hooks (`src/hooks`) remain focused and composable.
- **Testing**
  - Changes include appropriate tests or clear rationale when tests aren’t practical.
  - Test updates reflect intended behavior (see [testing-strategy.md](./testing-strategy.md)).
- **Readability**
  - Names reflect intent; functions remain small and single-purpose.
  - Comments explain “why” (not “what”).
- **Tooling compliance**
  - Linting/formatting/typecheck pass locally and in CI (see [tooling.md](./tooling.md)).

Approvals & merging:

- At least **one approval** is expected for routine changes.
- Potentially require **two approvals** for high-risk areas (auth, data model changes, transaction calculations) depending on team policy.
- All required CI checks must be green before merging.

Agent collaboration:

- If you use automated agents to help with implementation or refactoring, follow the collaboration and safety guidance in `AGENTS.md` (prompt hygiene, scoped changes, verification steps, and how to present diffs for review).

---

## Onboarding Tasks

If you’re new to the codebase, use the following path to become productive quickly:

1. **Get the app running locally**
   - Follow the commands in **Local Development** and verify you can access the main pages (Dashboard, Income, Expense, Categories).
2. **Learn the “happy path” data flow**
   - Read through:
     - `src/pages/TransactionEntryPage.tsx` (entry UX and routing by kind)
     - `src/features/transactions/transactionSchema.ts` (validation + parsed values)
     - `src/features/transactions/buildTransactionInserts.ts` (how UI input becomes stored rows)
3. **Skim the core shared utilities**
   - `src/lib/format.ts` for formatting conventions
   - `src/lib/recurrence.ts` for recurrence/installments logic
4. **First contribution suggestions**
   - Small UI improvements in `src/components` or `src/pages`
   - Add/adjust tests for recurrence or formatting helpers
   - Documentation updates (this folder), especially where scripts/tooling differ from assumptions
5. **Where to look for “starter” work**
   - Search issues/boards for labels like `good first issue`, `help wanted`, `docs`, `chore`, or `test`.
   - If no tracker is configured, ask maintainers for a short list of safe starter tasks (e.g., improving `TransactionList` sorting UX, adding test coverage for recurrence boundaries, tightening types).

Related resources:
- [testing-strategy.md](./testing-strategy.md)
- [tooling.md](./tooling.md)
