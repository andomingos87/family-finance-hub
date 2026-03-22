## Security & Compliance Notes

This project (“Family Finance Hub”) is a client application that handles personal financial data (e.g., transactions, categories, family membership). As such, it must be treated as **high-sensitivity** even when operating in non-production environments.

### Security objectives

- **Confidentiality:** prevent unauthorized disclosure of financial and identity data.
- **Integrity:** prevent unauthorized modification of transactions, categories, and family membership.
- **Availability:** maintain predictable access and recoverability (backups, safe rollouts).
- **Least privilege:** minimize permissions both in the UI and in the backend data layer (Row-Level Security, scoped tokens).
- **Auditability:** ensure security-relevant events can be traced (auth events, data writes, permission changes).

### Baseline guardrails (project-wide)

- **Do not trust the client:** all authorization decisions must be enforced server-side (e.g., database policies / API authorization), not only in React route guards.
- **Row-Level Security (RLS) required:** all multi-tenant tables (e.g., “family”-scoped resources) must be protected with RLS policies that reference the authenticated user identity.
- **Secure-by-default data access:** prefer explicit, parameterized queries (via the backend client SDK) and avoid “admin/service role” access in the browser.
- **Input validation:** validate and normalize user input prior to persistence. The transactions feature uses schema-based validation (see `src/features/transactions/transactionSchema.ts`).
- **Minimize data exposure in the UI:** display only necessary fields; avoid rendering identifiers and internal metadata unless needed for debugging.
- **Logging hygiene:** do not log tokens, session objects, or full financial payloads in production; redact PII/financial fields in diagnostics.
- **Dependency hygiene:** keep dependencies updated; treat auth/database SDK upgrades as security-sensitive changes requiring review.
- **Secure builds and deployments:** environment variables are injected at build time; never embed secrets in the bundle.

For architectural context (components, hooks, and overall data flow), see: [architecture.md](./architecture.md).

---

## Authentication & Authorization

### Identity provider and session model

Authentication is handled through an application-level provider and context:

- **Auth provider:** `AuthProvider` (`src/contexts/AuthProvider.tsx`)
- **Auth context contract:** `AuthContextValue` (`src/contexts/auth-context.ts`)
- **Auth hook:** `useAuth` (`src/hooks/useAuth.ts`)
- **Route protection:** the application uses a “protected route” pattern (see `Protected` in `src/App.tsx`) to restrict access to authenticated users.
- **Login UI:** `LoginPage` (`src/pages/LoginPage.tsx`)

**Session strategy (recommended and expected):**

- Use the identity provider’s standard session mechanism (typically an access token + refresh token pair managed by the provider SDK).
- Prefer **short-lived access tokens** with refresh handled via secure provider flows.
- Persist session state according to provider best practices (avoid localStorage for long-lived secrets unless the provider explicitly requires it and compensating controls exist).

> Note: Even with client-side route guards, authorization must still be enforced in the backend (e.g., database RLS). Client protection is a UX measure, not a security boundary.

### Token format and handling

The exact token format depends on the configured identity provider (commonly JWT). Regardless of format:

- Treat tokens as **secrets**.
- Never log tokens, never include them in URLs, and never store them in plaintext outside provider-managed storage.
- Ensure all network calls are made over **TLS (HTTPS)**.

### Authorization model (tenant and roles)

The application data model indicates multi-user grouping via a “family” concept:

- `Family`, `FamilyMember` (`src/types/database.ts`)
- `ensureFamilyForUser` bootstraps a family record for a user (`src/lib/bootstrapFamily.ts`)

**Recommended authorization approach:**

1. **Tenant scoping:** every transaction/category record must be associated with a `family_id` (or equivalent), and reads/writes must be restricted to members of that family.
2. **Membership enforcement:** enforce membership checks through RLS policies or API authorization middleware.
3. **Role model (if used):**
   - *Member:* can create and view transactions for their family.
   - *Admin/Owner:* can manage categories, invite/remove members, and perform sensitive actions (e.g., bulk edits).
4. **UI authorization:** hide/disable actions the current role cannot perform, but do not rely on UI checks as the only enforcement.

### Common authorization checks (must be enforced server-side)

- A user can only:
  - Read/write transactions belonging to their family
  - Read/write categories belonging to their family (if categories are tenant-scoped)
  - Update only permitted fields (e.g., status updates via `useUpdateTransactionStatus` in `src/hooks/useTransactions.ts`)
- A user cannot:
  - Access another family’s data by guessing IDs
  - Perform administrative actions without the corresponding role claim/membership flag

---

## Secrets & Sensitive Data

### Data classification

Treat the following as **Sensitive**:

- Authentication artifacts: access tokens, refresh tokens, session objects
- User identifiers that can be tied to a person (email, UID)
- Financial data:
  - `TransactionRow` fields (amounts, dates, recurrence, categories, statuses)
  - Aggregations shown in dashboards
- Family membership data (`FamilyMember`)

Treat the following as **Internal** (still not public):

- Non-secret configuration values (public API URLs, feature flags)
- Client-side computed/derived values that do not reveal personal information alone

### Where secrets must live (and must not live)

**Allowed locations for secrets (choose according to your deployment):**

- CI/CD secret store (GitHub Actions Secrets, GitLab CI variables, etc.)
- Cloud provider secret managers (AWS Secrets Manager / SSM Parameter Store, GCP Secret Manager, Azure Key Vault)
- Deployment platform secrets (Vercel/Netlify/Render/Fly.io secrets)

**Disallowed locations:**

- `.env` files committed to the repository
- Any file under `src/` (bundled into the client)
- Hard-coded values in TS/TSX, including “temporary” test keys
- Issue trackers, chat logs, screenshots, or documentation pages

### Environment variables and “public” configuration

This is a Vite-based frontend (see `src/vite-env.d.ts`), meaning variables prefixed with `VITE_` are typically **exposed to the browser bundle**.

Rules:

- **Never store secrets in `VITE_*` variables.**
- `VITE_*` should contain only public, non-sensitive configuration (e.g., public project URL, anonymous public keys, feature flags).
- Any privileged key (e.g., service role keys, admin tokens) must remain server-side only and never be shipped to the client.

### Encryption requirements

- **In transit:** HTTPS/TLS required for all API/provider calls. Do not allow mixed content.
- **At rest:** rely on the backing data store’s encryption-at-rest. For highly sensitive fields, consider additional application-level encryption (server-side) if required by policy.
- **Client storage:** minimize persisted data. If the auth provider stores tokens client-side, ensure it uses secure mechanisms and follows vendor guidance.

### Rotation and revocation

Minimum expectations:

- **Auth keys/certs:** rotate per identity provider guidance, at least every 90–180 days for manually managed secrets.
- **Database/API keys (if any):** rotate at least every 90 days or immediately upon suspected exposure.
- **Compromised credentials:** immediate revocation and re-issuance; invalidate active sessions when possible.

Operational practices:

- Maintain an inventory of secrets and owners.
- Automate rotation where feasible.
- Ensure that rotation does not require code changes (configuration-only).

### Safe handling in code

- Avoid logging full objects returned from auth SDKs or database clients.
- Redact sensitive fields in error reporting.
- Validate all user input prior to creating transaction rows; generation helpers such as `buildTransactionRows` (`src/features/transactions/buildTransactionInserts.ts`) should operate on validated input (see `transactionSchema.ts`).

---

## Compliance & Policies

The exact compliance scope depends on where and for whom the app is deployed. At minimum, adopt the following as applicable:

- **Data protection / privacy**
  - GDPR-aligned principles (data minimization, purpose limitation, right to deletion) if EU residents’ data is processed.
  - Clear retention rules for transaction and membership data.
- **Security controls**
  - Access control: enforce least privilege (RLS, role-based authorization).
  - Secure development: code review for auth/data-access changes; dependency vulnerability monitoring.
  - Logging and monitoring: retain security logs while respecting privacy constraints.
- **Evidence expectations (typical)**
  - Documented RLS / authorization policies and a review record
  - Incident response runbook and incident reports
  - Secret inventory and rotation logs
  - Dependency audit results (SCA) and remediation records

If stronger frameworks are required (e.g., SOC 2), align operational controls (change management, access reviews, audit logging, vendor management) accordingly.

---

## Incident Response

When a security incident is suspected (token leakage, unauthorized access, data integrity issue, or privacy breach), follow this process.

### Detection and triage

1. **Identify the signal**
   - User report, unusual data access patterns, error spikes, suspicious auth events, or monitoring alerts.
2. **Initial triage**
   - Determine severity: data exposure vs. attempted access vs. service outage.
   - Identify affected users/tenants (“family”) and timeframe.
3. **Preserve evidence**
   - Do not delete logs.
   - Snapshot relevant configuration and recent deployments/changes.

### Containment

- Revoke compromised sessions and rotate any potentially exposed keys.
- Disable affected features temporarily if needed (e.g., transaction writes) to protect integrity.
- If the incident relates to authorization/RLS, immediately apply a restrictive “deny-by-default” policy until fixed.

### Eradication and recovery

- Patch the root cause (e.g., missing RLS predicate, improper client-side filtering, misconfigured environment variable).
- Re-deploy and validate with targeted tests.
- Restore affected data from backups if integrity was impacted.

### Post-incident actions

- Write a postmortem including:
  - Timeline, impact, root cause, contributing factors
  - Corrective actions (code fixes, policy updates, monitoring improvements)
- Add regression tests and checks for the class of issue found (especially for authorization boundaries).
- Review [architecture.md](./architecture.md) and update it if architectural changes were made to prevent recurrence.

### Contacts and escalation (project requirement)

Maintain (outside the repository or in a private operations doc) a current list of:

- On-call primary and secondary contacts
- Identity provider admin contact
- Database/platform admin contact
- Communication channel for incidents (private)

Do not store personal phone numbers or private contact details in this public documentation.
