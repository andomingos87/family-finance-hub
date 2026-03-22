# AGENTS.md

## Dev environment tips
- Install dependencies with `npm install` before running scaffolds.
- Use `npm run dev` for the interactive TypeScript session that powers local experimentation.
- Run `npm run build` to refresh the CommonJS bundle in `dist/` before shipping changes.
- Store generated artefacts in `.context/` so reruns stay deterministic.

## Testing instructions
- Execute `npm run test` to run the Jest suite.
- Append `-- --watch` while iterating on a failing spec.
- Trigger `npm run build && npm run test` before opening a PR to mimic CI.
- Add or update tests alongside any generator or CLI changes.

## PR instructions
- Follow Conventional Commits (for example, `feat(scaffolding): add doc links`).
- Cross-link new scaffolds in `docs/README.md` and `agents/README.md` so future agents can find them.
- Attach sample CLI output or generated markdown when behaviour shifts.
- Confirm the built artefacts in `dist/` match the new source changes.

## Skill workflow (default)
- For new features or behavior changes, start with `test-driven-development`, then use `test-generation` for coverage.
- For bugs, start with `systematic-debugging`; use `bug-investigation` when root cause is unclear.
- Before opening or updating PRs, run `check-compiler-errors` and then `code-review`.
- For auth, RLS, migration, or data-access changes, run `security-audit` before merge.
- Use `pr-review` to validate scope, readability, and risk before final approval.
- Use `documentation` whenever scripts, workflow, or behavior changed in a user-visible way.
- Use `commit-message` to keep commit history aligned with Conventional Commits.

## Repository map
- `design-inspiration.jpg/` — explain what lives here and when agents should edit it.
- `docs/` — explain what lives here and when agents should edit it.
- `eslint.config.js/` — explain what lives here and when agents should edit it.
- `index.html/` — explain what lives here and when agents should edit it.
- `package-lock.json/` — explain what lives here and when agents should edit it.
- `package.json/` — explain what lives here and when agents should edit it.
- `README.md/` — explain what lives here and when agents should edit it.
- `skills-lock.json/` — explain what lives here and when agents should edit it.

## AI Context References
- Documentation index: `.context/docs/README.md`
- Agent playbooks: `.context/agents/README.md`
- Contributor guide: `CONTRIBUTING.md`
