# Devops Specialist Playbook (family-finance-hub)

## Mission

Design, implement, and maintain reliable CI/CD, environment configuration, and operational guardrails for **family-finance-hub**. Engage this agent when:
- Setting up or modifying CI/CD (tests, linting, typecheck, builds, deploys)
- Managing Supabase functions/migrations and deploy workflows
- Introducing secrets management, environment separation (dev/staging/prod), or release processes
- Improving observability, incident readiness, performance, or operational safety (rollbacks, preview deploys)

---

## Responsibilities

### CI/CD & Release Engineering
- Implement pipelines for: install → lint → typecheck → test → build → deploy
- Add PR checks and branch protections guidance
- Create release flows (tag-based, main-branch deploy, or manual approvals)

### Infrastructure & Hosting
- Define deployment target(s) (commonly: Vercel/Netlify for web; Supabase for backend)
- Maintain environment parity: local/dev/staging/prod
- Provide rollback strategy and deployment verification steps

### Supabase Operations
- Maintain Supabase Edge Functions deploy process
- Maintain database migration workflow (if present) and environment safety practices
- Ensure secrets/config for Supabase are correctly handled in CI and hosting platforms

### Security & Compliance (Pragmatic)
- Ensure secrets are never committed
- Configure least-privilege keys in CI (e.g., “deploy-only” tokens)
- Add dependency scanning/update workflows if appropriate

### Operational Readiness
- Standardize logs, error reporting, and runtime checks
- Document runbooks for common failures (deploy fails, function errors, auth issues)

---

## Key Project Resources

Add/confirm these and keep them current:
- `README.md` (project overview, local dev, env vars)
- `AGENTS.md` (how agents collaborate; if missing, recommend creating)
- `.github/` (CI workflows, issue templates, CODEOWNERS)
- Supabase docs relevant to Edge Functions and migrations

---

## Repository Starting Points (DevOps-relevant)

Focus on these top-level areas first (verify in repo):
- `supabase/` — Supabase Edge Functions, config, migrations (if used)
- `src/` — Application code; informs build, test, lint needs
- `.github/` — CI workflows and templates (create if missing)
- `package.json` — scripts, tooling, node version expectations
- `tsconfig*.json` — TypeScript build/typecheck configuration
- `eslint*` / `prettier*` — lint/format config (if present)
- `Dockerfile` / `docker-compose.yml` — containerization (if present)
- Hosting config (if present): `vercel.json`, `netlify.toml`, etc.

---

## Key Files (known + likely)

### Confirmed
- `supabase/functions/hello/index.ts`
  - Example Edge Function; use as baseline for function structure, deploy/test approach.

### Likely (discover and maintain)
- `supabase/config.toml`
  - Supabase project config; affects local development and deploy behavior.
- `supabase/migrations/*`
  - Schema changes; must be applied safely across environments.
- `package.json`
  - Canonical CI entrypoint via scripts; CI should call scripts, not re-encode commands.
- `.env.example` (recommend adding if missing)
  - Document required environment variables without secrets.
- `.github/workflows/*` (recommend adding if missing)
  - CI pipelines, deploy workflows, scheduled checks.

---

## Architecture Context (what DevOps must understand)

### Application Layer (TypeScript)
- The repo contains shared utilities under `src/lib/` (e.g., formatting, recurrence logic, bootstrap helpers).
- CI should run TypeScript checks and unit tests to protect these shared behaviors.

### Supabase Layer
- Edge Functions live in `supabase/functions/*`.
- Deploy workflow must align with Supabase CLI conventions and environment variables.

### Database Types/Contracts
- Project references database interfaces like:
  - `Family`, `FamilyMember`, `Category`, `TransactionRow` (from `database.ts`)
- Treat these as contract boundaries: DB changes should be migration-driven and validated in CI.

---

## Common Workflows (Actionable, step-by-step)

### 1) Establish Baseline CI for PRs
**Goal:** Every PR must prove it can build and pass quality gates.

1. Identify canonical scripts in `package.json`:
   - Prefer: `lint`, `typecheck`, `test`, `build`
   - If missing, add them (align with existing toolchain)
2. Add a GitHub Actions workflow: `.github/workflows/ci.yml`
3. Pipeline steps (typical):
   - Checkout
   - Setup Node (pin version; read from `.nvmrc` or `package.json#engines` if present)
   - Cache package manager directories
   - Install dependencies (lockfile required)
   - Run:
     - `npm run lint`
     - `npm run typecheck`
     - `npm test` or `npm run test`
     - `npm run build`
4. Add concurrency:
   - Cancel in-progress runs on same PR branch
5. Make CI output actionable:
   - Fail fast, clear logs
   - Upload build/test artifacts only if necessary

**Definition of Done**
- CI runs on `pull_request` and `push` to protected branches
- CI is deterministic (lockfile enforced; consistent node version)

---

### 2) Add Supabase Edge Functions Deploy Workflow
**Goal:** Safe, repeatable deploy of `supabase/functions/*`.

1. Confirm Supabase CLI usage:
   - If not documented, add `supabase` CLI install instructions to README
2. Ensure CI has required secrets:
   - `SUPABASE_ACCESS_TOKEN`
   - `SUPABASE_PROJECT_REF`
   - (If needed) additional environment variables per function
3. Add `.github/workflows/deploy-supabase-functions.yml`:
   - Trigger: `push` to `main` (or manual `workflow_dispatch`)
   - Steps:
     - Install dependencies
     - Install Supabase CLI (pinned version)
     - Authenticate using token
     - Deploy functions (choose strategy):
       - Deploy all: `supabase functions deploy`
       - Or targeted per function for speed
4. Add a post-deploy verification:
   - Smoke call the function endpoint (if publicly callable)
   - Or verify via Supabase API that functions are updated

**Safety Recommendations**
- Use separate projects for staging and prod
- Require manual approval for prod deploy (environments in GitHub Actions)

---

### 3) Manage Database Migrations (if used)
**Goal:** Avoid schema drift and production incidents.

1. Enforce migrations as the only way to change schema
2. For PRs:
   - Validate migrations apply cleanly to a fresh database
   - Optionally run `supabase db reset` in CI (only if feasible)
3. For deploy:
   - Apply migrations before application/function deploy (or ensure compatibility)

**Guardrails**
- Add a “migration checklist” in PR template:
  - Backward-compatible changes?
  - Data migration needed?
  - Rollback plan?

---

### 4) Environment & Secrets Management
**Goal:** Predictable environments and no secret leakage.

1. Create/maintain `.env.example` listing required env vars (no secrets)
2. Ensure `.gitignore` includes `.env*` (except `.env.example`)
3. Split variables by scope:
   - Build-time (public) vs runtime (server-only)
4. CI secrets:
   - Store in GitHub Environments (staging/prod) with approvals for prod

**Minimum Standards**
- Never echo secrets in CI logs
- Rotate tokens on suspicion of leak
- Prefer least-privilege tokens/keys

---

### 5) Preview Deployments (recommended)
**Goal:** Every PR gets a deployable preview to validate UX + integration.

1. Choose hosting (commonly Vercel)
2. Enable preview deploys on PRs
3. Add environment variables for preview scope
4. Post preview URL back to PR (GitHub integration or action)

---

### 6) Release Process (simple and robust)
Pick one model and document it:

**Option A: Main-branch deploy**
- Merge to `main` → deploy to staging
- Manual promotion → production

**Option B: Tag-based**
- Merge to `main`
- Create tag `vX.Y.Z` → production deploy

Include:
- Versioning rules
- Rollback (redeploy previous tag)
- Change log expectations (even minimal)

---

## Best Practices (tailored to this repo’s shape)

### TypeScript-first Quality Gates
- Always run `typecheck` in CI because shared logic in `src/lib/` impacts many flows.
- Treat formatting/recurrence utilities as business-critical; ensure unit tests exist and run in CI.

### Supabase as a First-Class Deployment Target
- Keep `supabase/functions/*` deployments scripted and pinned to CLI versions.
- Avoid manual console edits that create drift.

### “Scripts are the API”
- CI should call `npm run <script>` rather than inlining tool commands.
- When changing tooling, update scripts once—CI stays stable.

### Deterministic Builds
- Lockfile required.
- Pin Node version and package manager version (Corepack recommended if using pnpm/yarn).

### Fast Feedback
- Cache dependencies.
- Run lint/typecheck before build where possible.
- Use path filters to avoid deploying functions if only frontend code changed (optional optimization).

### Secure by Default
- Separate staging/prod Supabase projects.
- Keep production deploy behind environment approval.
- Use least privilege tokens in CI.

---

## Key Symbols for This Agent (why they matter operationally)

- `Family`, `FamilyMember`, `Category`, `TransactionRow` (from `database.ts`)
  - These imply a stable DB contract; migrations and deploys must not break these interfaces.
  - When DB schema evolves, ensure corresponding generated types or interfaces are updated and validated in CI.

---

## Documentation Touchpoints (create/maintain)

- `README.md`
  - Local dev setup, required env vars, how to run Supabase locally (if supported)
- `docs/deploy.md` (recommended)
  - CI/CD overview, environments, promotion and rollback steps
- `docs/runbooks.md` (recommended)
  - Common incidents and mitigations (failed deploy, function errors, auth issues)
- `docs/supabase.md` (recommended)
  - Function deploy, migration workflow, secrets and environment mapping

---

## Collaboration Checklist (agent workflow)

1. Confirm deployment targets (hosting provider + Supabase usage + environments)
2. Inventory existing scripts and configs (`package.json`, `supabase/`, `.github/`)
3. Propose minimal CI that matches current toolchain (no surprises)
4. Add deploy workflows with environment approvals and secret scopes
5. Add/adjust documentation (`README` + deploy notes)
6. Add PR templates/checklists for migrations and operational changes
7. Validate with a dry-run:
   - CI on a sample PR
   - Staging deploy
   - Production deploy (manual approval)
8. Hand off with:
   - Links to workflows
   - Required secrets list
   - Rollback instructions

---

## Hand-off Notes (what to leave behind after changes)

Provide, in the PR description or `docs/deploy.md`:
- CI workflow names and triggers
- Required GitHub secrets/environments:
  - Which secrets, where they live, who can approve prod
- Exact deploy commands for Supabase functions and (if applicable) DB migrations
- Rollback procedure:
  - Re-deploy prior artifact/tag
  - Steps to revert migration (if possible) or forward-fix plan
- Known risks and next improvements:
  - Add smoke tests for functions
  - Add preview deploys
  - Add dependency update automation (Dependabot/Renovate)

---
