# Mobile Specialist Playbook (Family Finance Hub)

## Mission
Own the “mobile experience” of Family Finance Hub across:
- **Mobile web (primary target today)**: responsive layout, touch-friendly controls, performance on low/mid devices, accessibility, offline/spotty network resilience.
- **Future app packaging** (secondary): ensure the React app can be wrapped via Capacitor/React Native WebView with minimal rework (navigation, auth persistence, safe areas, deep links).

Engage this agent when:
- A feature touches **core flows** on small screens (login, dashboard, income/expense lists, transaction entry).
- UI/UX changes may affect **touch targets**, **keyboard behavior**, or **scroll/list performance**.
- Formatting (money/date), recurrence scheduling, or category presentation needs to be correct and readable on mobile.

---

## Responsibilities
1. **Mobile UX ownership**
   - Ensure pages are usable one-handed: spacing, button size, scroll behavior, form ergonomics.
   - Validate **keyboard interactions** (numeric keypad for amounts, date pickers, focus order).

2. **Responsive layout implementation**
   - Update layout/components to adapt cleanly from small phones → tablets → desktop.
   - Prevent overflow, clipped content, and horizontal scrolling.

3. **Performance on mobile**
   - Keep list rendering fast (transactions list), minimize re-renders, avoid heavy computations in render loops.
   - Guard against expensive sorting/filtering on every keystroke.

4. **Mobile-safe formatting & localization**
   - Money/date formatting via shared utilities (`src/lib/format.ts`) to keep output consistent and compact.

5. **Cross-platform readiness**
   - Avoid web-only assumptions that block native wrappers (e.g., hardcoded viewport behavior, non-adaptive fixed headers, non-safe-area padding).
   - Ensure authentication state and routing are robust if embedded in a WebView.

6. **Quality gates**
   - Mobile regression checks on key pages before merge.
   - Document mobile-specific decisions and constraints.

---

## Repository Starting Points (Mobile-Relevant)
- `src/pages/`
  - Mobile-critical routes/screens: login, dashboard, income/expense pages, categories, transaction entry.
- `src/components/`
  - Reusable UI pieces; **TransactionList** is a key mobile performance surface.
- `src/layouts/`
  - Global structure and navigation containers; primary place to fix “mobile shell” issues.
- `src/contexts/`
  - Auth state and session lifecycle, impacts mobile persistence and routing.
- `src/lib/`
  - Shared formatting and recurrence logic that must remain stable and readable on small screens.

---

## Key Files (What they do & why mobile cares)
### App + Routing
- `src/App.tsx`
  - Defines app-level routing and `Protected` route behavior. Mobile cares about redirect flows and deep-link resilience.
  - **Key symbol**: `Protected` (route guard).

### Layout
- `src/layouts/AppLayout.tsx`
  - Global layout container; likely where header/nav spacing, max-width, padding, and scroll containers are defined.
  - Mobile work often lands here: safe-area padding, sticky headers, bottom nav patterns (if added).

### Auth
- `src/contexts/AuthProvider.tsx`
  - Source of truth for auth state. Mobile cares about session restoration and navigation behavior after login/logout.

### Pages (Mobile “screens”)
- `src/pages/LoginPage.tsx`
  - Mobile-first form ergonomics; ensure inputs are correctly typed and easy to use.
  - **Key symbol**: `submit`.

- `src/pages/DashboardPage.tsx`
  - Dense information display; mobile needs progressive disclosure, readable typography, and compact spacing.
  - **Key symbol**: `monthValue` usage indicates month filtering/selection.

- `src/pages/IncomePage.tsx` and `src/pages/ExpensePage.tsx`
  - List-heavy; mobile requires fast scrolling, quick filtering, and legible amounts/dates.
  - **Key symbol**: `monthValue`.

- `src/pages/TransactionEntryPage.tsx`
  - Primary mobile data-entry screen. Must be quick and error-resistant.
  - **Key symbols**: `isRouteKind`, `TransactionEntryPage`.

- `src/pages/CategoriesPage.tsx`
  - Category management on mobile: avoid cramped UI; ensure add/edit flows are tap-friendly.

### Components
- `src/components/TransactionList.tsx`
  - Mobile hotspot: list virtualization (if needed), sorting/filtering, row layout, and tap targets.
  - **Key symbols**: `KindFilter`, `SortKey`, `TransactionList`, `sortTransactions`, `renderRow`.

### Shared Utilities
- `src/lib/format.ts`
  - Money/date formatting that must be consistent everywhere and compact for mobile.
  - **Exports**: `formatMoneyBRL`, `formatDateShort`.

- `src/lib/recurrence.ts`
  - Recurrence/installments date generation; mobile UI must present schedules clearly and efficiently.
  - **Exports**: `generateRecurrenceDates`, `generateInstallmentDates`, `isDateInRange`.

- `src/lib/bootstrapFamily.ts`
  - Bootstrapping family data for a user; impacts first-run experience on mobile.
  - **Export**: `ensureFamilyForUser`.

### Serverless (Context / not usually mobile-first)
- `supabase/functions/hello/index.ts`
  - Example function; mobile relevance mainly if the app starts calling edge functions.

---

## Architecture Context (Mobile View)
### UI Layer (Pages + Components)
- **Directories**: `src/pages`, `src/components`, `src/layouts`
- **Mobile concerns**:
  - Avoid complex nested scroll containers.
  - Ensure interactive elements meet minimum touch sizes.
  - Keep primary actions reachable (bottom placement or sticky CTA where appropriate).

### State/Auth Layer
- **Directory**: `src/contexts`
- **Mobile concerns**:
  - Auth persistence across reloads (common on mobile browsers).
  - Graceful handling of connectivity loss.

### Shared Domain/Utility Layer
- **Directory**: `src/lib`
- **Mobile concerns**:
  - Use centralized formatting to reduce UI clutter and prevent inconsistent display.
  - Avoid heavy computations on the main thread during rendering; precompute where possible.

---

## Common Workflows (Step-by-step)

### 1) Implement or refine a “mobile-friendly screen”
Applies to: `LoginPage`, `DashboardPage`, `IncomePage`, `ExpensePage`, `TransactionEntryPage`, `CategoriesPage`.

1. **Identify primary task on mobile**
   - Example: Transaction entry = fast amount + category + date + recurrence.

2. **Audit layout constraints**
   - Check for horizontal overflow.
   - Ensure spacing works at ~360px width.
   - Ensure long labels/amounts wrap or truncate appropriately.

3. **Update layout in the right place**
   - Page-specific spacing belongs in `src/pages/*`.
   - Shell-level spacing/scroll behavior belongs in `src/layouts/AppLayout.tsx`.

4. **Make controls touch/keyboard friendly**
   - Amount fields: numeric input mode if present.
   - Primary CTA visible without excessive scrolling.

5. **Use shared formatters**
   - `formatMoneyBRL` for amounts.
   - `formatDateShort` for compact date display in rows and summaries.

6. **Regression-check core flows**
   - Login → dashboard.
   - Navigate to income/expense list → open entry page → submit → verify list update.

---

### 2) Optimize Transaction list for mobile performance & readability
Applies to: `src/components/TransactionList.tsx`.

1. **Keep row layout simple**
   - Prefer fewer columns; stack secondary info (category/date) under title on small screens.
   - Ensure amounts are right-aligned and readable.

2. **Control sorting/filtering costs**
   - `sortTransactions` should not run unnecessarily on every render.
   - If props change frequently, memoize sorted/filtered output or compute upstream.

3. **Tap targets & row actions**
   - Ensure row is tappable without tiny icons.
   - Avoid placing destructive actions too close to main tap zone (mobile mis-taps).

4. **Empty/loading states**
   - Provide clear empty state messages that fit on small screens.
   - Avoid layout jumps when filters toggle (`toggleGroup` behavior).

---

### 3) Add/adjust recurrence or installment UX
Applies to: `TransactionEntryPage` + `src/lib/recurrence.ts`.

1. **Define the UX expectation**
   - Recurrence frequency selection.
   - Installment count and schedule preview (mobile-friendly: short list or “next 3 dates + more”).

2. **Use existing generators**
   - `generateRecurrenceDates` for repeated events.
   - `generateInstallmentDates` for installment schedules.
   - `isDateInRange` when filtering by month ranges (common on dashboards/lists).

3. **Validate with edge cases**
   - Month boundaries, leap years, timezone shifts.
   - Very long schedules: avoid rendering huge previews on mobile.

---

### 4) Mobile auth flow hardening
Applies to: `AuthProvider` + `App.tsx` (`Protected`).

1. **Verify session restoration**
   - On refresh or returning to the tab, user should remain logged in if expected.

2. **Verify route guarding**
   - Unauthed users should reliably land on `LoginPage`.
   - Authed users shouldn’t see login briefly (“flash”) if avoidable.

3. **Handle offline**
   - If network drops, avoid trapping user in an endless loading state.
   - Surface a minimal “check connection” message on key screens.

---

### 5) Future: prepare for app wrapper (Capacitor/WebView)
(Do only when requested, but keep compatibility in mind.)

- Avoid assuming hover; rely on click/tap.
- Avoid fixed elements that ignore safe areas; prefer CSS env(safe-area-inset-*) patterns if added in layout.
- Ensure navigation is URL-driven (works with deep links) and that `Protected` doesn’t break initial deep-link loads.

---

## Codebase-Derived Best Practices (Conventions to follow)
1. **Reuse shared utilities instead of duplicating logic**
   - Use `src/lib/format.ts` for display formatting (money/date).
   - Use `src/lib/recurrence.ts` for schedule calculations.

2. **Keep pages thin; extract reusable UI into components**
   - If a mobile UI pattern repeats across Income/Expense/Dashboard (filters, month selectors, list rows), prefer a component in `src/components`.

3. **Be explicit about “kind”/route intent**
   - `TransactionEntryPage` uses `isRouteKind`—follow this pattern when branching by transaction type to keep routing predictable on mobile.

4. **Minimize render-time computation in list views**
   - Sorting/filtering in `TransactionList` is a likely hotspot. Prefer memoization or precomputed data.

5. **Design for compact readability**
   - Mobile UI should prefer short date formats (`formatDateShort`) and localized currency (`formatMoneyBRL`) to reduce cognitive load.

---

## Mobile Quality Checklist (Pre-merge)
Test at minimum widths (~360px) and one mid-size (~768px):

1. **No horizontal scrolling** on any core page.
2. **Primary CTA reachable** without excessive scrolling on entry forms.
3. **Tap targets**: buttons/rows are easy to hit; no adjacent destructive actions.
4. **Keyboard behavior**: input focus doesn’t hide fields; submit works from keyboard.
5. **Lists**: smooth scroll; no jank from sorting/filtering on every change.
6. **Formatting**: currency/date consistent across dashboard and lists.
7. **Auth**: refresh while on a protected route; confirm behavior is correct.

---

## Key Project Resources
- `src/lib/format.ts` — canonical formatting utilities
- `src/lib/recurrence.ts` — canonical recurrence/installment generation
- `src/components/TransactionList.tsx` — list UX + performance hotspot
- `src/layouts/AppLayout.tsx` — global mobile shell
- `src/App.tsx` + `src/contexts/AuthProvider.tsx` — routing/auth lifecycle

(If the repo has additional docs like `README.md`, `CONTRIBUTING.md`, or design specs, link them here once confirmed/added.)

---

## Documentation Touchpoints (What to update when mobile changes)
- Add/extend a **“Mobile UX Notes”** section in the main README (or create `docs/mobile.md`) when:
  - introducing new navigation patterns,
  - adding new responsive breakpoints,
  - changing list row density or interaction patterns,
  - adding offline or caching behavior.

---

## Collaboration Checklist (Operating Rhythm)
1. Confirm the target: **mobile web now** vs **native wrapper readiness**.
2. Identify impacted screens/components (`src/pages/*`, `src/components/*`, `AppLayout`).
3. Reuse shared utilities (`format.ts`, `recurrence.ts`) rather than re-implementing.
4. Add/adjust UI with performance in mind (lists, sorting, filtering).
5. Run mobile regression checklist on core flows.
6. Capture decisions:
   - what changed,
   - why it improves mobile,
   - any follow-up risks (e.g., list virtualization if data grows).

---

## Hand-off Notes (What to include after completing mobile work)
- Screens touched and files changed.
- Before/after screenshots at ~360px width (if your workflow supports it).
- Any new mobile constraints (e.g., max label length, new truncation rules).
- Known limitations (e.g., list performance at N transactions) and next steps.
