# Healthcare Governance — Phase 5

## What's implemented

The full governance engine per the approved Phase 0 architecture
(`src/lib/governance/`):

- **`data-classification.ts`** — resource- and field-level classification
  (`PUBLIC`/`INTERNAL`/`CONFIDENTIAL`/`HIGHLY_SENSITIVE_HEALTHCARE`).
  Unregistered resource types default to the most conservative
  classification, never the most permissive.
- **`policy-registry.ts`** — the Level A/B mapping. Unregistered actions on
  a `HIGHLY_SENSITIVE_HEALTHCARE` resource default to Level B — the safety
  net the approved architecture requires.
- **`risk-engine.ts`** — `computeRisk()` + `deriveControls()`, pure
  functions implementing the approved risk matrix (Section 10).
- **`consent-policy.ts`** — `isConsented()`: absence of an explicit record
  defaults to NOT consented for any purpose requiring explicit consent
  (never assumed-yes).
- **`retention-policy.ts`** — `decideDeletion()`: a legal hold always wins;
  otherwise the least-destructive valid option, never a raw `DELETE`.
- **`export-policy.ts`** — `evaluateExport()`: self-export is low risk with
  no approval; bulk export is `CRITICAL` and requires approval.
- **`break-glass-policy.ts`** — `computeBreakGlassScope()`/
  `computeBreakGlassExpiry()`: scoped, time-boxed, never "allow
  everything."
- **`index.ts`** (`evaluateGovernance()`) — composes all of the above into
  the Level-B pipeline and unconditionally writes a
  `GovernanceDecisionLog` entry, allowed or denied.

All of the above are pure or near-pure functions with dedicated unit
tests (`tests/unit/governance/`) — this is deliberate: policy logic is
the highest-value thing to test in this phase, since a bug here is a
silent governance failure, not a crash.

## Concrete features demonstrating the engine end-to-end

Since no HIGHLY_SENSITIVE_HEALTHCARE resource exists yet (medical
records, prescriptions, etc. are Phase 7+), the engine is demonstrated
against what exists now:

- **Patient consent** (`/patient/consent`) — grant/revoke consent per
  purpose (insurer sharing, research, marketing), versioned
  (`Consent`/`ConsentVersion`, never overwritten in place).
- **Patient privacy requests** (`/patient/privacy`) — self-service data
  export (auto-approved, low risk) and account deletion (evaluated via
  `decideDeletion()`, checked against `LegalHold`, queued for admin
  review unless denied outright).
- **Admin privacy request queue** (`/dashboard/privacy-requests`) —
  review and resolve pending requests.
- **Admin governance registry view** (`/dashboard/governance`) — read-only
  reference of the Level A/B policy registry.
- **Break-glass** — engine, DB models, and service (`breakGlassService`)
  are complete and tested, but not wired to a UI this phase — see
  "Deliberately deferred" below.

## Deliberately deferred (and why)

- **Break-glass UI**: there's no patient clinical-record screen yet for a
  doctor/nurse to click "emergency access" from — that screen is Phase
  7-10 (medical records). Building a UI trigger now would mean attaching
  it to the thin Patient administrative record, which doesn't reflect
  what break-glass access is actually for. The mechanism
  (activate/review/revoke, full DB schema, scoped time-boxed grants,
  unit-tested policy) is real and ready; the "Request Emergency Access"
  button gets wired into the patient detail view once that view exists.
- **Account-deletion anonymization logic**: `resolveRequest()` records the
  governance decision and status transition correctly, but the actual
  PII-scrubbing step for COMPLETED deletions is a documented follow-up —
  safer to design once real clinical data exists to consider alongside it
  (a naive "null out the User row" could orphan future clinical records in
  ways worth designing against up front).
- **DB-backed, admin-editable policy registry**: code-level config for v1.
  No resource yet needs runtime reconfiguration, and the
  governance.policy.view/update permissions already exist in the catalog
  for when a DB-backed version is warranted (flagged in
  policy-registry.ts).
- **Retention policy table**: LegalHold is modeled now (a hard safety rail
  worth having even with few current holders), but a full RetentionPolicy
  table with per-resource-type retention periods is deferred until Phase
  7+ resources actually need differentiated retention windows.

## Bugs I caught myself making, this phase

Twice while writing this phase I reused an existing SecurityEventType
value as a placeholder for a new event that didn't have its own type yet
(once for consent changes, once for break-glass revocation) rather than
adding the correct dedicated enum value. Both were caught during self-
review before running any verification — not by the compiler, since a
string literal that happens to already exist in the union type checks out
fine. Fixed by adding CONSENT_CHANGED, PRIVACY_REQUEST_CREATED,
PRIVACY_REQUEST_RESOLVED, BREAK_GLASS_ACTIVATED, BREAK_GLASS_REVIEWED, and
BREAK_GLASS_REVOKED as proper, distinct event types. Flagging this because
it's a bug class tsc can't catch (type-correct but semantically wrong) —
worth a second look at event-type choices in any future phase, not just a
compiler pass.

## Verification performed for Phase 5

- `npm run typecheck` — 0 errors on the first pass this phase (previous
  phases' lessons — re-running tsc after adding files, not trusting
  vitest to type-check — applied from the start)
- `npm run lint` — 0 errors after one fix (unescaped apostrophes in JSX)
- `npm run format` — clean
- `npm run test` — 134/134 passing (87 carried over + 47 new: 6
  data-classification, 6 policy-registry, 14 risk-engine, 7
  consent-policy, 4 retention-policy, 4 export-policy, 6 break-glass-policy)
- `npm run build` — succeeds, 33 routes
- Production server boot: all four new governed routes
  (/patient/consent, /patient/privacy, /dashboard/privacy-requests,
  /dashboard/governance) correctly 307-redirect to /login without a
  session; no server errors
