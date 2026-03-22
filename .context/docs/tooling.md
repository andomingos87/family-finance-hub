## Tooling & Productivity Guide

This project is a Vite + React + TypeScript app. The goal of this guide is to centralize the commands, editor settings, and lightweight automation that keep day-to-day development fast and consistent across contributors.

At a high level:

- **Vite** powers local dev server, builds, and preview.
- **TypeScript** provides type safety across `src/types`, features (e.g. `src/features/transactions`), hooks (`src/hooks`), and UI (`src/pages`, `src/components`).
- A small set of scripts and editor integrations should be used to standardize formatting, catch type errors early, and keep PRs clean.

For the overall dev lifecycle (setup → run → verify → submit PR), see: **[development-workflow.md](./development-workflow.md)**.

---

## Required Tooling

> The exact script names can vary depending on the `package.json`. Use the commands listed below as the “standard intent”; if a script is missing, add it to `package.json` so the team converges on the same workflow.

- **Node.js (LTS) + npm**
  - **Required**: Node.js LTS (recommend **20.x** or newer LTS)
  - **Install**:
    - Windows/macOS: https://nodejs.org (LTS)
    - Optional (recommended): use a version manager (nvm/nvm-windows, fnm, volta) to align versions across machines/CI
  - **What it powers**: dependency installation, running scripts (`dev`, `build`, `test`, etc.).

- **Git**
  - **Required**: any recent Git version
  - **Install**: https://git-scm.com/downloads
  - **What it powers**: branching, commits, PR workflow, (optional) hooks.

- **Vite**
  - **Required**: comes as a project dependency (no global install needed)
  - **Install**:
    ```bash
    npm install
    ```
  - **What it powers**:
    - fast dev server (HMR)
    - production build
    - previewing the production build locally

- **TypeScript**
  - **Required**: comes as a project dependency (no global install needed)
  - **Install**:
    ```bash
    npm install
    ```
  - **What it powers**:
    - type-checking the app and shared types (e.g. `src/types/database.ts`)
    - better editor IntelliSense/refactors

- **VS Code (recommended)**
  - **Optional but strongly recommended** for consistent TypeScript + Vite DX
  - **Install**: https://code.visualstudio.com/
  - **What it powers**: fast navigation, lint/format on save, integrated terminal, debugging.

---

## Recommended Automation

The best automation is the kind that runs quickly and prevents low-signal review feedback (format-only diffs, obvious type errors, etc.). The sections below describe recommended scripts and how to use them.

### Standard npm scripts (recommended)

Add/align these scripts in `package.json` so everyone uses the same commands:

- **Dev server**
  ```bash
  npm run dev
  ```
  - Runs Vite in development mode with HMR.
  - Typical usage: keep it running while developing UI under `src/pages` / `src/components`.

- **Production build**
  ```bash
  npm run build
  ```
  - Generates the production bundle.
  - Run before opening a PR to ensure the app builds cleanly.

- **Preview production build**
  ```bash
  npm run preview
  ```
  - Serves the output of `npm run build` locally.
  - Useful to validate routing and runtime behavior in a production-like environment.

- **Type-check (no emit)**
  ```bash
  npm run typecheck
  ```
  - Recommended script implementation:
    - `tsc -p tsconfig.json --noEmit`
  - Catches type errors early (particularly helpful when changing shared types like `src/types/database.ts` or feature logic in `src/features/transactions/*`).

- **Lint / format (if configured)**
  If the repo includes ESLint/Prettier (or similar), standardize on:
  ```bash
  npm run lint
  npm run format
  npm run format:check
  ```
  - `lint` should fail on CI-worthy issues.
  - `format` should auto-fix formatting.
  - `format:check` should be CI-friendly (no file writes).

> If lint/format tooling is not yet present, consider adding **ESLint** (with TypeScript + React plugins) and **Prettier** as a baseline. This reduces review churn significantly.

### Pre-commit hooks (recommended)

Hooks keep the main branch clean by blocking commits that obviously fail. Recommended approach:

- Use a hook manager such as **Husky** (or a lightweight alternative) plus **lint-staged**.
- Recommended pre-commit checks:
  - format staged files (Prettier)
  - lint staged files (ESLint)
  - optionally run `tsc --noEmit` if it’s fast enough for the codebase size

Example intent (not copy/paste exact—align with your toolchain):

- **Pre-commit**:
  - `prettier --write` on staged `.{ts,tsx,js,jsx,css,md,json}`
  - `eslint --fix` on staged `.{ts,tsx,js,jsx}`
- **Pre-push** (optional):
  - `npm run typecheck`
  - `npm run build` (optional; may be too slow for frequent pushes)

### Watch / fast feedback modes

Use watch modes where possible to shorten feedback loops:

- Keep `npm run dev` running during UI work.
- If you add a type-check watch script, prefer:
  ```bash
  npm run typecheck -- --watch
  ```
  or create:
  ```json
  "typecheck:watch": "tsc -p tsconfig.json --noEmit --watch"
  ```

### “Quality gate” before PR (recommended)

Run this locally before opening a PR (or ensure CI runs it):

```bash
npm run typecheck
npm run build
npm run lint   # if available
```

This is especially important when changing:
- shared types (`src/types/*`)
- transaction building logic (`src/features/transactions/buildTransactionInserts.ts`)
- recurrence/format utilities (`src/lib/*`)
- hooks (`src/hooks/*`) that can affect multiple pages

---

## IDE / Editor Setup (optional)

Recommended VS Code setup to catch issues early and reduce formatting diffs.

### Extensions

- **ESLint** (if the repo uses ESLint)
- **Prettier - Code formatter** (if Prettier is used)
- **EditorConfig for VS Code** (if `.editorconfig` is present)
- **Tailwind CSS IntelliSense** (only if Tailwind is used in this repo)
- **Vitest** (only if tests are present and use Vitest)

### Workspace settings (recommended)

Create `.vscode/settings.json` (or align existing settings) with:

```json
{
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit"
  },
  "typescript.tsdk": "node_modules/typescript/lib",
  "files.eol": "\n",
  "editor.defaultFormatter": "esbenp.prettier-vscode"
}
```

Notes:
- Using the workspace TypeScript (`typescript.tsdk`) avoids “works on my machine” TS version differences.
- If ESLint is not installed, remove the `source.fixAll.eslint` entry.

### Debugging Vite (optional)

VS Code can attach to the dev server in Chromium-based browsers. If you add a `.vscode/launch.json`, keep it simple:

- Start `npm run dev`
- Launch the browser pointing at the Vite URL (commonly `http://localhost:5173`)

---

## Productivity Tips (optional)

### Keep commands memorable with npm aliases

If contributors frequently run the same sequences, add convenience scripts (thin wrappers) to `package.json`, for example:

- `check`: runs typecheck + lint + build
- `fix`: runs format + lint --fix (if supported)

Example intent:

```json
{
  "scripts": {
    "check": "npm run typecheck && npm run lint && npm run build",
    "fix": "npm run format && npm run lint -- --fix"
  }
}
```

### Use targeted searches for common refactors

A few high-impact areas when making changes:

- **Types**: `src/types/database.ts` (shared domain types)
- **Transaction entry flow**: `src/pages/TransactionEntryPage.tsx`, `src/features/transactions/*`
- **Formatting/recurrence behavior**: `src/lib/format.ts`, `src/lib/recurrence.ts`
- **Data hooks**: `src/hooks/useTransactions.ts`, `src/hooks/useCategories.ts`

Keeping these paths in mind helps you quickly locate the “source of truth” during debugging/refactors.

### Prefer “small loop” verification

Instead of running a full build after every small edit:

- Rely on `npm run dev` + editor type errors for quick iterations.
- Run `npm run typecheck` when you touch shared types or cross-cutting hooks.
- Run `npm run build` before pushing or opening a PR.

---

## Related Resources

- [development-workflow.md](./development-workflow.md)
