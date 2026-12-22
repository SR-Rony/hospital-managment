# Hospital Management & Healthcare Platform — Phase 0: Architecture & Planning

**Status:** Draft for review — no code has been written. Per the phase-execution rule, Phase 1 will not begin until this document is approved.

---

## 1. System Architecture

### 1.1 Layered architecture

```
Client (Browser)
   │  React Server/Client Components, Tailwind, shadcn/ui
   ▼
Next.js App Router (Edge/Node runtime)
   │  Route Handlers, Server Actions
   ▼
Middleware
   │  Session verification, locale routing, security headers, rate limiting
   ▼
Authorization Layer  (src/lib/auth, src/lib/permissions)
   │  AuthN check → Role/Permission check → Patient-scope check
   ▼
Governance Layer  (src/lib/governance)
   │  Classification → Purpose → Consent → Risk → Required controls → Audit decision
   ▼
Service Layer  (src/server/services)
   │  Business logic, orchestration, transactions
   ▼
Repository Layer  (src/server/repositories)
   │  Prisma queries, scoped by tenant/facility/patient
   ▼
PostgreSQL (via Prisma)

Cross-cutting: Audit Logging, Validation (Zod), Error Handling, i18n, Observability
```

**Key architectural rule:** UI components never call Prisma or services directly. Every mutation/query for sensitive data flows through Server Action/Route Handler → Validation → AuthN → AuthZ → Governance → Service → Repository → Audit. This is enforced structurally (services accept an authenticated/authorized `ActorContext`, not raw user input) so a missing check fails loudly rather than silently.

### 1.2 Deployment shape (target)

Single Next.js application (monolith-first, modular internally) backed by PostgreSQL, with clean seams for extraction later:

- **Redis** — session cache, rate limiting counters, background job queue (future).
- **Object storage** (S3-compatible) — medical documents, radiology images, CMS media — accessed only via short-lived signed URLs.
- **Background jobs** — notifications, exports, retention sweeps (future: BullMQ/Redis or a managed queue).
- **Email/SMS providers** — behind a provider-agnostic interface (`src/lib/email`, `src/lib/sms`).
- **Payment providers** — behind a provider-agnostic interface (`src/features/payments`), no provider SDK in business logic.
- **DICOM/PACS** — radiology module designed with an abstraction boundary (`RadiologyStudy` references external study IDs) so a PACS integration can be added without schema rework.
- **AI services** — no direct calls today; `src/lib/governance/ai-policy.ts` reserved as the mandatory gate for any future integration (de-identification, minimization, provider approval).

---

## 2. Module Dependency Map

```
config, types, i18n           (no internal deps — foundation)
        │
lib/db, lib/validation, lib/security      (depends on config)
        │
lib/auth  ──────────────► lib/permissions ──────────────► lib/governance
        │                        │                                │
        └────────────────────────┴───────────► server/repositories
                                                         │
                                                server/services
                                                         │
                                                server/actions / app/api
                                                         │
                        features/* (feature UI + feature-local hooks/schemas)
                                                         │
                                          components/* (dumb, presentational)
                                                         │
                                                    app/ (routes)
```

Dependency rules:

- `lib/governance` may depend on `lib/permissions` and `lib/auth` types, but **not** the reverse — permission checks must not require a governance decision to exist, keeping the base authorization layer independently testable.
- `server/repositories` are the only layer allowed to import Prisma Client.
- `features/*` may import from `lib`, `server/actions`, and `components`, never directly from `server/repositories`.
- `components/ui` (shadcn primitives) have zero domain knowledge.
- Circular imports between `features/*` modules are disallowed; cross-feature needs go through `server/services` or shared `types`.

---

## 3. Database ERD (logical design)

High-level entity clusters and relationships (Mermaid, for `docs/database/`):

```mermaid
erDiagram
  USER ||--o{ USER_ROLE : has
  ROLE ||--o{ USER_ROLE : assigned
  ROLE ||--o{ ROLE_PERMISSION : grants
  PERMISSION ||--o{ ROLE_PERMISSION : included_in

  USER ||--o| PATIENT : "profile (if patient)"
  USER ||--o| DOCTOR : "profile (if doctor)"
  USER ||--o| STAFF : "profile (if staff)"

  FACILITY ||--o{ DEPARTMENT : has
  DEPARTMENT ||--o{ DOCTOR : staffs
  DEPARTMENT ||--o{ STAFF : staffs

  DOCTOR ||--o{ DOCTOR_SCHEDULE : defines
  PATIENT ||--o{ APPOINTMENT : books
  DOCTOR ||--o{ APPOINTMENT : attends
  APPOINTMENT ||--o| APPOINTMENT_STATUS_HISTORY : tracks

  PATIENT ||--o{ MEDICAL_RECORD : owns
  MEDICAL_RECORD ||--o{ DIAGNOSIS : contains
  MEDICAL_RECORD ||--o{ VITAL : contains
  MEDICAL_RECORD ||--o{ CLINICAL_NOTE : contains
  MEDICAL_RECORD ||--o{ TREATMENT_PLAN : contains
  PATIENT ||--o{ ALLERGY : has
  MEDICAL_RECORD ||--o{ MEDICAL_DOCUMENT : attaches

  DOCTOR ||--o{ PRESCRIPTION : issues
  PATIENT ||--o{ PRESCRIPTION : receives
  PRESCRIPTION ||--o{ PRESCRIPTION_ITEM : lists
  PRESCRIPTION_ITEM }o--|| MEDICINE : references

  MEDICINE ||--o{ MEDICINE_BATCH : stocked_as
  MEDICINE_BATCH ||--o{ STOCK_MOVEMENT : tracked_by
  SUPPLIER ||--o{ MEDICINE_BATCH : supplies
  PRESCRIPTION ||--o{ PHARMACY_TRANSACTION : dispensed_via

  DOCTOR ||--o{ LAB_ORDER : requests
  PATIENT ||--o{ LAB_ORDER : subject_of
  LAB_ORDER ||--o{ LAB_RESULT : produces
  LAB_RESULT ||--o{ LAB_RESULT_VALUE : contains
  LAB_TEST ||--o{ LAB_REFERENCE_RANGE : defines

  DOCTOR ||--o{ RADIOLOGY_ORDER : requests
  RADIOLOGY_ORDER ||--o{ RADIOLOGY_STUDY : produces
  RADIOLOGY_STUDY ||--o| RADIOLOGY_REPORT : reported_as

  WARD ||--o{ ROOM : contains
  ROOM ||--o{ BED : contains
  PATIENT ||--o{ ADMISSION : admitted_via
  ADMISSION ||--o| BED : occupies
  ADMISSION ||--o{ BED_TRANSFER : records
  ADMISSION ||--o| DISCHARGE : ends_with

  PATIENT ||--o{ INVOICE : billed
  INVOICE ||--o{ INVOICE_ITEM : lists
  INVOICE ||--o{ PAYMENT : paid_by
  PAYMENT ||--o| REFUND : may_have
  PATIENT ||--o| INSURANCE : covered_by

  PATIENT ||--o{ CONSENT : grants
  CONSENT ||--o{ CONSENT_VERSION : versioned_as
  PATIENT ||--o{ PRIVACY_REQUEST : files
  RESOURCE ||--o{ LEGAL_HOLD : may_be_held
  RESOURCE ||--o{ RETENTION_POLICY : governed_by

  USER ||--o{ AUDIT_LOG : generates
  USER ||--o{ ACCESS_LOG : generates
  USER ||--o{ EXPORT_REQUEST : requests
```

**Design notes:**
- `USER` is the identity table; `Patient` / `Doctor` / `Staff` are 1:1 profile extensions, not separate identity systems. This keeps auth centralized while letting each profile carry domain-specific fields.
- `AUDIT_LOG` and `ACCESS_LOG` are append-only in application logic (no update path exposed above the repository layer) and will use DB-level `REVOKE UPDATE/DELETE` for the application role, with a separate migration-only role able to modify — this gives "immutable-style" logs without needing a specialized ledger DB in v1.
- Soft deletion (`deletedAt`) is used for clinically/financially relevant records (Patient, MedicalRecord, Invoice, Prescription); hard deletion is reserved for genuinely non-sensitive, non-regulated rows (e.g., a draft CMS page with no publish history).
- All patient-linked clinical tables carry `facilityId`/`departmentId` (denormalized at write time) to make scope filtering an indexed WHERE clause rather than a join-time computation.
- Full field-level schema will be produced in Phase 1 as `prisma/schema.prisma` plus `docs/database/erd.md`; this phase intentionally stops at entity/relationship level to avoid committing to field types before the governance model (Section 8) is approved, since classification affects column-level decisions (e.g., encryption-at-rest candidates).

---

## 4. RBAC Matrix (role → primary responsibilities)

| Role | Primary scope |
|---|---|
| SUPER_ADMIN | Full platform configuration, org-level, break-glass oversight |
| ADMIN | Facility-level administration, most modules, no raw security-key access |
| DOCTOR | Assigned/treating patients, clinical modules, own schedule |
| NURSE | Assigned patients (ward/department), vitals, nursing notes, admissions support |
| RECEPTIONIST | Registration, scheduling, check-in/out — administrative data only |
| PHARMACIST | Prescriptions (dispense), inventory — no unrelated clinical data |
| LAB_TECHNICIAN | Lab orders assigned to them, results entry (pre-verification) |
| RADIOLOGY_TECHNICIAN | Radiology orders assigned to them, study upload (pre-verification) |
| ACCOUNTANT | Billing, invoices, payments — no clinical data |
| HR | Staff records (employment data) — no clinical/patient data |
| STAFF | Baseline authenticated-employee access (profile, internal notices) |
| SECURITY_ADMIN | Audit logs, security settings, role/permission configuration — not general patient data |
| PATIENT | Self only (`SELF` scope), via patient portal |

Roles are a **coarse grouping for UI/navigation and as a default permission bundle**; every server-side check evaluates permission + scope, not role name, so a role can be reconfigured without code changes.

---

## 5. Permission Matrix (representative — full list ships with Phase 4)

| Resource | Permissions | Typically granted to |
|---|---|---|
| patient | view, create, update, archive, export, merge | RECEPTIONIST(view/create/update-admin fields), DOCTOR/NURSE(view within scope), ADMIN(most), SECURITY_ADMIN(merge review) |
| medical_record | view, create, update, correct, archive, export | DOCTOR, NURSE(limited: vitals/notes), ADMIN(export=governed) |
| prescription | view, create, update, cancel, dispense | DOCTOR(create/update/cancel), PHARMACIST(view/dispense) |
| lab_result | view, create, verify, correct, export | LAB_TECHNICIAN(create), DOCTOR(verify-adjacent view), designated verifier(verify) |
| appointment | view, create, update, cancel | RECEPTIONIST, PATIENT(self), DOCTOR(own schedule) |
| billing | view, create, update, refund, export | ACCOUNTANT, RECEPTIONIST(create, limited) |
| settings | view, update | ADMIN, SUPER_ADMIN |
| role | view, create, update, delete | SUPER_ADMIN, SECURITY_ADMIN(view) |
| security.audit | view | SECURITY_ADMIN, SUPER_ADMIN |
| governance.policy | view, update | SUPER_ADMIN, SECURITY_ADMIN |

Every permission check is `(actor, permission, resource, resourceContext) → allow/deny`, evaluated server-side via a single `can()` function so there is one code path to audit and test, not one per feature.

---

## 6. Patient-Scope Matrix

| Scope | Meaning | Example holder |
|---|---|---|
| SELF | Own record only | PATIENT |
| ASSIGNED_PATIENTS | Patients with an active clinical relationship (appointment, admission, assigned care) | DOCTOR, NURSE |
| DEPARTMENT | Patients currently associated with the actor's department | some NURSE/RECEPTIONIST configurations |
| FACILITY | All patients at the actor's facility | facility ADMIN |
| ORGANIZATION | All patients across facilities | SUPER_ADMIN (rare, audited) |
| GLOBAL | Unrestricted | never granted by default; reserved for system/migration tooling only |
| EMERGENCY | Temporary, reason-logged, time-boxed | Break-glass grant only |

`ASSIGNED_PATIENTS` is computed, not stored as a flat flag — it's derived from active appointments/admissions/care-team membership at query time (or a maintained materialized association table for performance), so access naturally expires when the clinical relationship ends.

---

## 7. Healthcare Governance Decision Matrix

Reusable engine in `src/lib/governance`, invoked before any sensitive operation:

```
Input:  { actor, action, resource, resourceId?, patientId?, purpose, context }

1. classify(resource)                 → DataClassification
2. checkAuthentication(actor)         → deny if not authenticated
3. checkPermission(actor, action)     → deny if missing
4. checkPatientScope(actor, patientId)→ deny if out of scope (unless break-glass)
5. checkPurpose(action, purpose)      → deny if purpose invalid for action
6. checkConsent(patientId, action)    → deny/flag if required consent missing
7. computeRisk(classification, action, volume) → LOW | MEDIUM | HIGH | CRITICAL
8. deriveControls(risk)               → { requiresMfa, requiresReauthentication,
                                            requiresApproval, requiresAudit, requiresReason }
9. if any hard check fails            → DENY
10. else                              → ALLOW + attach requiredControls
11. always                            → write AuditLog (even on deny)

Output:
{
  allowed: boolean,
  riskLevel: "LOW"|"MEDIUM"|"HIGH"|"CRITICAL",
  requiredControls: string[],
  requiresReason: boolean,
  requiresMfa: boolean,
  requiresReauthentication: boolean,
  requiresApproval: boolean,
  requiresAudit: boolean,
  requiresConsent: boolean
}
```

If any step cannot be confidently evaluated (missing context, ambiguous scope), the default is **DENY** — the only exception is the explicit, separately-controlled Break-Glass workflow (Section 13-equivalent, implemented as `break-glass-policy.ts`), which itself still runs through this same pipeline with `purpose = EMERGENCY` and mandatory reason + enhanced audit.

Files planned (all under `src/lib/governance/`): `data-classification.ts`, `access-policy.ts`, `risk-engine.ts`, `consent-policy.ts`, `retention-policy.ts`, `export-policy.ts`, `deletion-policy.ts`, `break-glass-policy.ts`, `sharing-policy.ts`, `audit-policy.ts`, `index.ts` (composes the pipeline above).

---

## 8. Data Classification Strategy

| Level | Definition | Examples |
|---|---|---|
| PUBLIC | Safe for anonymous web visitors | Hospital info, published doctor profile, CMS pages |
| INTERNAL | Employee-only, non-clinical | Staff directory, internal announcements |
| CONFIDENTIAL | Personal but not clinical | Patient contact info, billing address, appointment metadata |
| HIGHLY_SENSITIVE_HEALTHCARE | Protected health information | Diagnosis, prescriptions, lab results, radiology reports, clinical notes |

Classification is attached at the **resource-type level** in code (`data-classification.ts` maps resource → classification) rather than inferred ad hoc per query, so a new field on an existing sensitive table inherits its classification automatically instead of requiring a new decision.

---

## 9. Consent Strategy

- `Consent` records are versioned (`ConsentVersion`) — a patient's consent to a given purpose (e.g., "share records with insurer") is a value-in-time, not a mutable boolean, so historical consent state is reconstructible for audit.
- Consent is evaluated per **purpose**, not globally ("consent to treatment" ≠ "consent to research use" ≠ "consent to third-party sharing").
- Absence of an explicit consent record for a purpose that requires it defaults to **not consented** (deny), never assumed-yes.
- Consent changes are themselves audited (`CONSENT_CHANGED` event) and require the patient's own action or an authorized representative flow (documented separately when guardianship/representative access is designed — flagged as an open item in Section 19).

---

## 10. Retention Strategy

- Each governed resource type maps to a `RetentionPolicy` (retention period, legal basis category — informational only, not a legal compliance claim).
- Retention is enforced by a scheduled job (future background-job infra) that moves eligible records through `ARCHIVE → ANONYMIZE` rather than hard-deleting clinical data by default.
- `LegalHold` on a resource suspends any retention/deletion action regardless of policy or user request, and is itself a SECURITY_ADMIN/SUPER_ADMIN-gated action.
- Deletion requests always go through the Delete Governance decision (`DENY | ARCHIVE | RESTRICT | ANONYMIZE | DELETE`), never a direct `DELETE FROM`.

---

## 11. Audit Strategy

- Single `AuditLog` write path (`lib/governance/audit-policy.ts` → repository), called from the governance pipeline itself (Section 7, step 11) so audit coverage isn't dependent on each feature remembering to log.
- Captures: actor, action, resource, resourceId, timestamp, IP, user agent, before/after (for updates, field-diffed — not full-object dumps of unrelated fields), reason (when required), risk level, outcome (allowed/denied).
- `AccessLog` (lighter-weight, high-volume "record was viewed") is separated from `AuditLog` (state-changing/sensitive actions) to keep the audit table queryable and the access table optimized for volume.
- Application DB role has no UPDATE/DELETE grant on audit tables; only migration tooling does.

---

## 12. Security Architecture

- **AuthN:** hashed passwords (Argon2id or bcrypt — finalized in Phase 3), secure httpOnly/SameSite cookies, session store ready for Redis, architecture accommodates OTP/MFA/passkeys as additive factors without a schema rewrite (`AuthFactor` table planned).
- **AuthZ:** centralized `can()` evaluator; middleware only handles coarse route gating (is-authenticated, locale), never fine-grained resource decisions — those always happen server-side at the action/handler level, never trusting a middleware pass-through as sufficient.
- **Transport/headers:** CSP, HSTS, X-Content-Type-Options, Referrer-Policy, frame-ancestors 'none' on dashboard routes.
- **Input handling:** Zod at every trust boundary (form, Server Action, Route Handler, query params); Prisma parameterization prevents SQL injection by construction; output encoding via React's default escaping (no `dangerouslySetInnerHTML` on user/patient content).
- **Rate limiting & lockout:** login and password-reset endpoints rate-limited per IP+account; progressive lockout with audit event.
- **File uploads:** type allow-listing, size limits, private object storage only, signed URLs with short TTL, malware-scan hook point reserved (no scanning engine bundled by default — flagged as an open item).
- **Secrets:** `.env.example` documents required variables with placeholder values only; no secret ever committed or logged.

---

## 13. API / Server-Action Architecture

Standard request pipeline for every sensitive endpoint:

```
Request → Zod schema validation → requireSession() → can(actor, action, resource) 
        → governanceCheck() [if resource is HIGH/CRITICAL classified]
        → service.execute(actorContext, validatedInput)
        → repository (transaction if multi-step)
        → audit.write()
        → typed response (ApplicationError subtype on failure, never raw stack trace)
```

Server Actions are used for form-bound mutations inside a single portal; Route Handlers are used where a stable HTTP contract is needed (webhooks, exports, future external integrations, file streaming). Both funnel through the same service layer — no duplicated business logic between the two.

---

## 14. Folder Structure

The structure proposed in the master prompt is adopted as-is (`src/app`, `src/components`, `src/features`, `src/lib`, `src/server`, `prisma`, `tests`, `docs`), since it already cleanly separates routing, presentation, domain logic, and data access. One addition: `src/lib/governance/` gets its own subtree as enumerated in Section 7, and `src/types/actor-context.ts` is called out explicitly as the shared type flowing through every layer (id, roles, permissions cache, facility/department, session metadata) — this is the type that makes "never trust the client" enforceable in the type system, since services will type-require an `ActorContext`, not accept raw request bodies.

---

## 15. UI / Design System Plan

- **Foundation:** Tailwind config with a small, deliberate design-token set (color, spacing, radius, shadow scales) rather than ad hoc utility classes — tokens documented in `docs/architecture/`.
- **Component tiers:** `components/ui` (shadcn primitives, unmodified behavior, themeable), `components/shared` (composed, still domain-agnostic — e.g., `DataTable`, `ConfirmDialog`, `EmptyState`), `components/forms`/`tables`/`charts`/`dialogs` (patterns reused across features), `components/layouts` (portal shells: admin, doctor, patient, nurse, reception, pharmacy, lab, radiology, public).
- **States:** every data-bearing screen implements loading (skeleton), empty, error, and success states as a matter of course — enforced via a shared page-template convention, not left to each page to reinvent.
- **Theming:** light/dark/system via CSS variables + `next-themes`-style approach; contrast targets checked against WCAG 2.2 AA.
- **Density:** clinical/admin dashboards favor information density with clear hierarchy over marketing-style whitespace; the public site favors a warmer, trust-building premium feel — these are treated as two distinct visual registers sharing one token system.

---

## 16. English/Bangla i18n Architecture

- All UI strings, validation messages, error messages, email/notification templates, and SEO metadata are keyed, never hard-coded, from day one — retrofitting i18n later is far more expensive than starting with it.
- Locale-aware routing (`/en/...`, `/bn/...`) at the App Router level; server components resolve locale from the route segment, not from client state, so SEO and server-rendered content are correctly localized without a hydration flash.
- Zod validation messages are mapped to translation keys rather than hard-coded English strings, so server-side validation errors are also localized.
- Architecture keeps translation resources as structured JSON per namespace (per feature) to keep bundle size and translator workflow manageable, with a clear path to add further languages later without restructuring.

---

## 17. Testing Strategy

- **Unit:** governance decision functions, permission evaluator, validation schemas, pure service logic.
- **Integration:** service + repository against a real (test) PostgreSQL instance — especially transactional flows (appointment booking, bed assignment, invoice/payment).
- **E2E:** critical user journeys per portal (patient books appointment; doctor writes prescription; pharmacist dispenses; receptionist checks in a patient) using seeded synthetic data.
- **Security suite (`tests/security`):** cross-patient access attempts (Doctor A must not read Doctor B's unassigned patient), cross-role attempts (Receptionist must not read clinical notes), forced-browsing to unauthorized routes, export-without-permission attempts, break-glass without reason rejected, audit log written on both allow and deny paths.
- Every sensitive feature's acceptance criteria explicitly includes: happy path, validation failure, unauthorized, forbidden, not found, conflict, and at least one governance-specific test (consent/retention/scope/audit as applicable) — this is treated as a Definition of Done, not an optional extra pass.

---

## 18. Deployment Architecture

- Environment tiers: `local` (docker-compose Postgres), `staging`, `production` — same schema/migrations path (`prisma migrate deploy`) across all three, no manual DB edits in staging/production.
- Config via environment variables only (`.env.example` as the source of truth for required keys); no secret ever baked into the Next.js build.
- Health-check endpoint and structured logging from Phase 1 onward, so monitoring/error-tracking (Phase 19+) has something to attach to.
- Object storage and Redis are optional in `local` (mockable) but expected to be present in `staging`/`production`, keeping local dev lightweight while production stays realistic.
- Backup strategy for Postgres and the retention/legal-hold interaction with backups is explicitly flagged as a Phase 19+ design task (Section 20 below), since it has governance implications (a backup can't silently defeat a deletion/anonymization decision).

---

## 19. Major Technical Assumptions

1. **Single organization, single facility for v1**, with the schema already multi-facility-capable (Section 47 of the master prompt) — building full multi-tenant isolation now would be over-engineering for a v1 the prompt describes as one hospital.
2. **"Assigned patients" for DOCTOR/NURSE** is derived from active appointments/admissions/care-team records, not a separately maintained ACL table, in v1 — flagged for revisit if the query pattern becomes a performance bottleneck.
3. **Patient guardianship / representative access** (e.g., a parent accessing a minor's record) is **not yet designed** — treated as an open question requiring explicit clarification before Phase 7, since it materially affects the Patient/scope model.
4. **MFA/OTP/passkeys** are architected for but not implemented in Phase 3 — v1 ships with strong password auth + session security, with the auth data model shaped to add factors without migration pain.
5. **No real payment/email/SMS/object-storage provider is selected yet** — Phase 1 will use local/mock implementations behind the provider-agnostic interfaces described in Sections 24/25 of the master prompt.
6. **"Immutable-style" audit logs** are implemented via DB-role privilege restriction in v1, not a cryptographically-chained ledger — flagged as a possible future hardening step (Section 20), not claimed as tamper-proof.
7. **Malware scanning** for uploaded documents is an integration point, not a bundled engine, in v1.

---

## 20. Potential Architectural Risks

| Risk | Impact | Mitigation direction |
|---|---|---|
| Governance pipeline becomes a performance bottleneck on high-frequency reads (e.g., dashboard lists) | Slow UI, temptation to bypass checks | Cache permission/scope resolution per request; keep the expensive path (full governance) reserved for HIGH/CRITICAL actions only, not every read |
| "Assigned patients" derivation logic drifts across features (each reimplements its own scope query) | Inconsistent authorization, security bugs | Single `resolvePatientScope(actor)` function reused everywhere scope is needed, unit-tested in isolation |
| Retention/legal-hold not honored by future backup/export tooling | Governance violation despite correct app-layer controls | Explicit design task before any bulk-export or backup-automation feature ships |
| Guardianship/representative access left undesigned | Blocks realistic pediatric/elder-care flows, or gets bolted on unsafely later | Requires clarification before Phase 7 (flagged above) |
| Break-glass misuse (used as a routine bypass rather than emergency access) | Erodes the access model's integrity | Enhanced audit + mandatory post-event review workflow + alerting on frequency, from Phase 5 |
| i18n retrofit temptation if translation keys are skipped "just for now" during a later crunch phase | Expensive rework, inconsistent UX | Treated as a Phase 1 foundation requirement, not deferred |
| Over-broad `ADMIN`/`SUPER_ADMIN` default permission bundles | Violates least-privilege principle | Permission bundles per role reviewed explicitly in Phase 4 acceptance, not assumed from role name alone |

---

## Architecture Summary

The platform is a modular-monolith Next.js application with a strict server-side authorization and governance pipeline sitting between every UI action and the database. Authorization is permission- and scope-based (not role-name-based), and every HIGH/CRITICAL-classified action passes through a single governance decision engine that determines risk, required controls (MFA, re-auth, approval, audit), and consent requirements before execution — defaulting to DENY when uncertain. The database is a normalized PostgreSQL schema via Prisma, with soft-deletion and append-only audit/access logs for regulated data. UI, i18n (English/Bangla), theming, and accessibility are treated as first-class foundation work rather than later polish.

## Decisions Made

- Modular monolith (Next.js full-stack) over microservices for v1.
- Governance engine as reusable server-side infrastructure (`src/lib/governance`), invoked from the request pipeline itself rather than per-feature.
- Patient scope computed from active clinical relationships, not a maintained ACL, in v1.
- Soft-delete + archive/anonymize as the default for clinical/financial data; hard delete reserved for non-regulated content.
- i18n, accessibility, and dark/light theming built in from Phase 1/2, not retrofitted.
- Provider-agnostic interfaces for payments/email/SMS/storage from day one, even with mock implementations in v1.

## Risks

See Section 20 above. Two items are flagged as **requiring your input before Phase 7**: (1) patient guardianship/representative access model, and (2) confirmation that single-facility-with-multi-facility-ready-schema is the correct v1 scope (vs. needing real multi-tenant isolation sooner).

## Acceptance Checklist (Phase 0)

- [x] Architecture documented
- [x] ERD documented (entity/relationship level; field-level schema deferred to Phase 1 by design)
- [x] Module dependency map
- [x] RBAC matrix
- [x] Permission matrix (representative; full list in Phase 4)
- [x] Patient-scope matrix
- [x] Governance decision matrix
- [x] Data classification strategy
- [x] Consent strategy
- [x] Retention strategy
- [x] Audit strategy
- [x] Security architecture
- [x] API/server architecture
- [x] Folder structure
- [x] UI/design system plan
- [x] i18n architecture
- [x] Testing strategy
- [x] Deployment architecture
- [x] Assumptions documented
- [x] Risks documented

## Recommended Next Step

Review this document, and specifically weigh in on the two flagged open items (guardianship/representative access; multi-facility timing). Once approved, Phase 1 (Project Foundation) begins: repo scaffold, TypeScript/ESLint/Prettier config, Next.js App Router base, Prisma connection, base UI shell, and theme wiring — with nothing else built ahead of that.

---

**STOP — awaiting review and approval before starting Phase 1.**
