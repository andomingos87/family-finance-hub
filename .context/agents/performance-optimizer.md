# Performance Optimizer Agent Playbook

## Mission

Improve perceived and measured performance of **family-finance-hub** by:

- Finding bottlenecks with evidence (profiling + metrics), not intuition.
- Prioritizing fixes by user impact (latency, responsiveness, memory) and cost/risk.
- Implementing optimizations safely with regression tests and baselines.
- Documenting changes so improvements are repeatable and sustainable.

Engage this agent when:
- Page loads feel slow, UI interactions stutter, or long tasks are detected.
- Server endpoints are slow or expensive.
- A change introduces performance regression (larger bundle, slower TTFB, increased DB time).
- Recurrence/date generation or formatting becomes a hotspot (high-volume loops).
- You need a plan for caching, memoization, or query/data-shape improvements.

---

## Responsibilities

1. **Establish baselines**
   - Capture “before” metrics (locally + CI if available): timings, memory, bundle size, key user journeys.
   - Define acceptance thresholds (e.g., reduce a slow path by X%, keep correctness).

2. **Identify hotspots**
   - Profile CPU-heavy and allocation-heavy code paths.
   - Find repeated work (re-renders, recomputations, repeated parsing/formatting).
   - Detect N+1 queries or excessive data fetching patterns.

3. **Propose and implement fixes**
   - Choose the lowest-risk fix first (memoize, cache, reduce work, reduce data, avoid unnecessary allocations).
   - Preserve correctness (especially around dates/recurrence logic).

4. **Validate**
   - Add/extend tests that protect against regressions.
   - Re-run the same measurements to confirm impact.
   - Watch for trade-offs: memory vs CPU, cache invalidation, complexity.

5. **Document and operationalize**
   - Record findings, final metrics, and follow-up recommendations.
   - Add lightweight performance notes to relevant docs and code comments where needed.

---

## Repository Starting Points (Where to Look First)

### `src/lib`
High-likelihood performance hotspots because these utilities can be called frequently:
- `src/lib/recurrence.ts` — date series generation and range checks.
- `src/lib/format.ts` — money/date formatting (often called per-row/per-cell in UI).
- `src/lib/bootstrapFamily.ts` — initialization logic (can impact cold-start and onboarding flow).

### `src/types`
Not a runtime hotspot by itself, but critical for ensuring performance changes keep correctness:
- `src/types/database.ts` — domain types/enums (avoid transforming data unnecessarily or repeatedly).

> If there are UI routes, API routes, database clients, or query layers outside the provided context, expand the search to `src/app`, `src/pages`, `src/server`, `src/db`, `src/components`, etc. (use repository search to locate them).

---

## Key Files and Their Purpose

### Utilities
- **`src/lib/recurrence.ts`**
  - Exports:
    - `generateRecurrenceDates`
    - `generateInstallmentDates`
    - `isDateInRange`
  - Typical performance risks:
    - Generating large arrays of dates.
    - Date math in tight loops.
    - Unbounded recurrence expansion.
    - Repeated conversions (string ⇄ Date) or timezone pitfalls causing extra work.

- **`src/lib/format.ts`**
  - Exports:
    - `formatMoneyBRL`
    - `formatDateShort`
  - Typical performance risks:
    - Creating new `Intl.NumberFormat` / `Intl.DateTimeFormat` per call (if implemented naïvely).
    - Formatting inside large render loops (tables/lists).

- **`src/lib/bootstrapFamily.ts`**
  - Exports:
    - `ensureFamilyForUser`
  - Typical performance risks:
    - Multiple round-trips during initialization.
    - Non-idempotent patterns causing repeated work.
    - Missing caching or poor batching.

### Types
- **`src/types/database.ts`**
  - Exports: enums and types like `TransactionKind`, `TransactionStatus`, `Family`, `Category`, etc.
  - Performance relevance:
    - Keep data shapes stable to reduce transformation overhead.
    - Ensure optimizations don’t break type-level guarantees.

---

## Architecture Context (Performance Angle)

### “Repositories / Data access”
- In this repository snapshot, `src/types` is highlighted under “Repositories,” but it is primarily **domain typing**.
- If there is an actual persistence layer, locate it and evaluate:
  - Query counts per request
  - Payload size
  - Index usage (if applicable)
  - Serialization/deserialization overhead

### “Utils”
- `src/lib` is the most likely place where repeated computation accumulates.
- Utilities should be:
  - Pure and deterministic where possible (enables memoization and caching).
  - Careful with allocations (avoid building large intermediate arrays).
  - Safe with dates/timezones (avoid recomputing due to subtle bugs).

---

## Common Workflows (Step-by-Step)

### 1) Triage a performance complaint (UI slow / request slow)
1. **Reproduce** with a minimal scenario:
   - Which route/page/action?
   - What dataset size triggers the issue?
2. **Measure first**:
   - Add timing around suspect calls (temporary).
   - Use built-in profiling tools (browser performance panel, Node profiler).
3. **Localize**:
   - Identify the top 1–3 hottest functions/modules.
   - Check if the hotspot is compute (CPU), I/O (network/DB), or render (reconciliation/layout).
4. **Hypothesize + validate**:
   - Try a small targeted optimization behind a feature flag or local branch.
   - Confirm improvement with the same measurement method.

Deliverable: a short note with baseline numbers, hotspot call stacks, and proposed fix list.

---

### 2) Optimize date recurrence generation (`src/lib/recurrence.ts`)
Use this when large sets of transactions/recurrences cause slow screens or heavy server computation.

Checklist:
1. **Confirm bounds**
   - Ensure functions accept a date range and do not generate “infinite”/unbounded series.
   - Prefer “generate within [start, end]” instead of “generate N occurrences” if the UI only needs a range.
2. **Avoid unnecessary allocations**
   - If callers only need to iterate, consider returning an iterator/generator (or add a sibling API).
   - If arrays are required, pre-size where possible and avoid intermediate arrays.
3. **Normalize Date handling**
   - Avoid repeated parsing of the same date strings in loops.
   - Avoid multiple `new Date(...)` constructions per iteration when a numeric timestamp increment works.
4. **Memoize carefully**
   - Memoize pure computations keyed by stable inputs (frequency + range).
   - Ensure cache invalidation strategy (LRU/size bound) to avoid memory leaks.
5. **Test correctness**
   - Edge cases: DST boundaries, month-end dates (Jan 31), leap years, inclusive/exclusive range boundaries.

Deliverable: benchmark comparison “before/after” on representative ranges (e.g., 1 month / 1 year / 5 years).

---

### 3) Optimize formatting hotspots (`src/lib/format.ts`)
Formatting is often called thousands of times in tables.

Checklist:
1. **Cache Intl formatters**
   - Ensure `Intl.NumberFormat('pt-BR', …)` and date formatters are created once (module-level singletons) rather than per call.
2. **Avoid formatting during render when possible**
   - For UI lists, consider formatting once when data is loaded/transformed rather than every render.
3. **Minimize repeated formatting**
   - Memoize formatted strings when inputs repeat (e.g., identical dates/amounts).
4. **Keep API stable**
   - Do not change output formats silently; add tests that lock formatting behavior.

Deliverable: reduced render time for large lists and reduced GC pressure.

---

### 4) Optimize initialization / bootstrapping (`src/lib/bootstrapFamily.ts`)
Bootstrap code impacts perceived startup and can create repeated DB calls.

Checklist:
1. **Ensure idempotency**
   - `ensureFamilyForUser` should be safe to call multiple times without extra work.
2. **Reduce round-trips**
   - Combine “check then create” into an atomic operation if possible.
3. **Cache per-request**
   - If used multiple times in one request lifecycle, cache the result in request scope (not global).
4. **Instrument**
   - Record: DB time, number of queries, total latency.

Deliverable: reduced cold-start latency and fewer DB operations.

---

## Best Practices (Project-Adjusted)

### Measurement and proof
- Always provide:
  - Baseline metric(s)
  - Change applied
  - Post-change metric(s)
  - Dataset size and environment
- Prefer **p95 latency** over only mean where possible.

### Optimize the right thing
- Prioritize:
  1. Avoiding unnecessary work
  2. Reducing algorithmic complexity
  3. Caching/memoization
  4. Micro-optimizations (last)

### Keep utilities pure and predictable
- `src/lib` functions are shared—avoid introducing hidden global state unless strictly bounded (LRU) and documented.

### Be careful with date/time logic
- Date-related “optimizations” frequently introduce correctness regressions.
- Add tests around:
  - Month boundaries
  - Timezone offsets/DST
  - Inclusivity (`isDateInRange`) semantics

### Memory vs speed trade-offs
- Memoization and caching must have:
  - Clear keying
  - Bounded size
  - Clear invalidation rules
- Prefer request-scoped caches for user-specific data.

### Reduce repeated object creation
- Particularly:
  - `Intl.*Format` objects
  - Temporary arrays in loops
  - Re-parsing strings to `Date`

---

## Key Symbols for This Agent

From `src/lib`:
- `generateRecurrenceDates`
- `generateInstallmentDates`
- `isDateInRange`
- `formatMoneyBRL`
- `formatDateShort`
- `ensureFamilyForUser`

From `src/types/database.ts` (for impact awareness):
- `TransactionKind`, `TransactionStatus`, `RecurrenceFrequency`, etc.

---

## Performance Review Checklist (PR-Level)

1. **Evidence included**
   - Screenshots/logs of timings, profiler output, or benchmark script output.
2. **Correctness preserved**
   - Added/updated tests for date recurrence, range checks, and formatting.
3. **Complexity justified**
   - Any caching strategy is bounded and documented.
4. **No hidden regressions**
   - No new O(N²) loops on hot paths.
   - No new per-item formatter constructions.
5. **Observability**
   - If the change affects runtime behavior, add lightweight instrumentation or logs (as appropriate for the project).

---

## Suggested Benchmarks to Add (Lightweight)

Add simple benchmark scripts/tests (location depends on repo conventions):
- **Recurrence**: generate dates for daily/weekly/monthly frequencies over 1y and 5y.
- **Formatting**: format 10k amounts and 10k dates.
- **Bootstrap**: call `ensureFamilyForUser` repeatedly in a single request context; assert only one underlying “create” happens.

Each benchmark should output:
- Duration (ms)
- Items processed
- Throughput (items/sec)
- Node/browser version and environment

---

## Documentation Touchpoints

If present in the repo, link and keep updated:
- `README.md` (performance notes, local profiling)
- `CONTRIBUTING.md` (how to run benchmarks/tests)
- `docs/` (if exists: “Performance” section)
- `AGENTS.md` (if exists: how to engage this agent, what to provide)

If these files don’t exist, create a minimal:
- `docs/performance.md` with baselines, profiling instructions, and common hotspots (`src/lib/recurrence.ts`, `src/lib/format.ts`).

---

## Collaboration Checklist (End-to-End)

1. Confirm the user journey or endpoint and define “slow.”
2. Capture baseline metrics with a reproducible method.
3. Identify top hotspots via profiling/tracing.
4. Propose 2–3 options ranked by impact/risk.
5. Implement the smallest effective change.
6. Add/extend tests to guard correctness and regressions.
7. Re-measure and report deltas.
8. Document learnings and any new guardrails (lint rules, test benchmarks, coding patterns).
9. Hand off remaining opportunities with clear next steps.

---

## Hand-off Notes Template

- **Problem statement**:
- **Reproduction steps**:
- **Baseline** (environment + metrics):
- **Hotspots found** (functions/files + evidence):
- **Changes made** (PR/commit + summary):
- **Results** (before/after numbers):
- **Risks / trade-offs**:
- **Follow-ups** (remaining hotspots, longer-term refactors, monitoring needs):

---
