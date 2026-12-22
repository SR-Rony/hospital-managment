# Hospital Management & Healthcare Platform — Phase 0 (Revised)

**Status:** Revision incorporating required architectural changes from review. This document supersedes `PHASE-0-ARCHITECTURE.md` for the ten sections below; all other Phase 0 sections (folder structure, i18n, testing, deployment, UI system) are unchanged and still apply.

---

## 1. Organization / Facility Model (revised)

Hierarchy is now explicit in both schema and authorization, not just "facility-ready" at the edges:

```
Organization
  └── Facility
        └── Department
              └── Users / Staff / Resources (Doctors, Beds, Wards, Rooms, etc.)
```

- `organizationId` and `facilityId` are carried on every operationally significant table (Patient, Appointment, MedicalRecord, Admission, Invoice, Prescription, LabOrder, RadiologyOrder, etc.), even though v1 has exactly one Organization and one Facility row. This is a cheap column to add now and an expensive one to backfill later.
- v1 seeds exactly one `Organization` → one `Facility` → several `Department`s. No tenant-isolation middleware, no per-facility connection routing, no cross-facility query complexity is built yet — that's the "do NOT implement full multi-tenant isolation yet" boundary.
- **Authorization evolution path:** the `ActorContext` (Section 14 of the original doc) already carries `facilityId`/`departmentId`. `resolvePatientScope(actor)` and `can()` are written to filter by `facilityId` from day one, even when there's only one possible value. Going to multi-facility later means changing *seed data and UI facility-switching*, not the shape of the authorization functions — this is the concrete mechanism that avoids a rewrite.

---

## 2. Guardian / Representative Access (revised — no longer an open blocker)

New entity, added to the ERD:

```
PatientRepresentative
  id
  patientId          → Patient
  representativeUserId  (nullable — may reference a User, or...)
  externalIdentityRef    (nullable — for a representative not yet a platform user)
  relationship        (e.g. PARENT, SPOUSE, CHILD, LEGAL_GUARDIAN, OTHER)
  authorityType        GUARDIAN | PARENT | LEGAL_REPRESENTATIVE | AUTHORIZED_CAREGIVER | EMERGENCY_CONTACT
  status               PENDING | ACTIVE | SUSPENDED | REVOKED
  scopeConfig          (JSON: which purposes/resource types this authority covers — see below)
  startsAt / endsAt
  verifiedAt           (nullable — set when authority is confirmed, e.g. legal guardianship document reviewed)
  createdAt / updatedAt
```

**Authorization treatment:** a representative is **not** a proxy login as the patient. It is a distinct actor whose access to a specific patient is evaluated exactly like any other cross-patient access:

```
authenticate(representativeUser)
→ permission check: representative.patient.view (a real, distinct permission, not patient.view)
→ relationship check: is there an ACTIVE PatientRepresentative row, unexpired, for this patient?
→ purpose check: does scopeConfig cover the requested purpose/resource type?
→ governance: representative access to HIGHLY_SENSITIVE_HEALTHCARE data is LEVEL B by default
→ consent/legal-authority check: EMERGENCY_CONTACT and unverified authorityTypes get a narrower default scope than a verified LEGAL_GUARDIAN
→ audit: every representative access is logged with the representative's own actor identity, never merged into the patient's own access trail
```

`scopeConfig` defaults are conservative: an `EMERGENCY_CONTACT` sees essentially nothing clinical by default (notification-only), a `PARENT`/`GUARDIAN` on a minor gets a broader but still explicitly enumerated default (appointments, general medical record — configurable per policy), and anything beyond default requires an explicit, audited grant. `verifiedAt = null` never blocks read of non-sensitive administrative info but does block HIGHLY_SENSITIVE_HEALTHCARE access until verification — this is a policy default, adjustable in `access-policy.ts`, not hardcoded per feature.

The full representative-management **UI/workflow** (verification document upload, admin review queue) is explicitly deferred past Phase 0 per your instruction — only the data model and the authorization path above are locked in now, so later phases build against a stable contract instead of bolting this on unsafely.

---

## 3. Governance Pipeline (revised — two-level model)

```
LEVEL A — Standard Authorization  (fast path, most reads)
  Authentication → Permission → Patient Scope → Facility Scope
  → ALLOW/DENY, lightweight AccessLog entry if resource is sensitive (see §5)

LEVEL B — Governance Authorization  (sensitive/high-risk operations)
  Authentication → Permission → Scope → Classification → Purpose → Consent
  → Risk → Required Controls (MFA/re-auth/approval/reason) → GovernanceDecisionLog
```

**Policy registry, not developer judgment call:** `src/lib/governance/policy-registry.ts` is a single, centrally-reviewed table mapping `(resourceType, action)` → `A | B`. Individual features **cannot** locally decide "this is standard, not governed" — they call `authorize(actor, action, resource)`, and the registry decides which level runs. A HIGHLY_SENSITIVE_HEALTHCARE resource/action pair defaults to Level B in the registry; changing that mapping is itself a `governance.policy.update` action (permission-gated, audited, SECURITY_ADMIN/SUPER_ADMIN only) — so it can't be quietly downgraded by a feature PR.

**Non-negotiable floor:** regardless of A or B, any read of a HIGHLY_SENSITIVE_HEALTHCARE resource always writes at least an `AccessLog` entry (Section 5). Level A being "fast path" means skipping the *risk/consent/controls computation*, not skipping *auditability* — those are decoupled now.

---

## 4. Data Classification (revised — field-level metadata)

Classification moves from resource-level-only to resource-level **+ field-level sensitivity metadata**, expressed as a declarative map, not scattered per-query logic:

```ts
// src/lib/governance/data-classification.ts
export const patientFieldClassification = {
  id: "INTERNAL",
  name: "CONFIDENTIAL",
  phone: "CONFIDENTIAL",
  email: "CONFIDENTIAL",
  dateOfBirth: "CONFIDENTIAL",
  address: "CONFIDENTIAL",
  diagnosis: "HIGHLY_SENSITIVE_HEALTHCARE",
  allergies: "HIGHLY_SENSITIVE_HEALTHCARE",
  clinicalNotes: "HIGHLY_SENSITIVE_HEALTHCARE",
} as const;
```

This metadata drives — without requiring encryption in v1 — four concrete mechanisms:

1. **DTO shaping** (Section 8 below): a mapper reads this map to decide which fields a given actor/scope is allowed to see.
2. **Export filtering:** the export-policy engine strips or redacts fields above the requesting actor's disclosure level.
3. **Masking:** low-privilege views (e.g., receptionist patient search) render `phone: "017••••••23"`-style masked fields rather than omitting the row entirely, where partial disclosure is appropriate.
4. **Future encryption targeting:** HIGHLY_SENSITIVE_HEALTHCARE-tagged columns are the documented candidate list for column-level encryption-at-rest, decided later without re-auditing the whole schema.

**Hard rule carried into every phase from here on: no Server Action or Route Handler returns a raw Prisma model to the client.** See Section 8.

---

## 5. Audit Architecture (revised — four distinct logs)

| Log | Purpose | Volume | Example events |
|---|---|---|---|
| `AuditLog` | State-changing / administrative operations | Medium | PATIENT_UPDATED, PRESCRIPTION_CREATED, ROLE_CHANGED, SETTINGS_CHANGED |
| `AccessLog` | High-volume reads of sensitive resources | High | PATIENT_VIEWED, MEDICAL_RECORD_VIEWED, LAB_RESULT_VIEWED |
| `SecurityEvent` | Authentication & security-relevant events | Medium | LOGIN_FAILED, ACCOUNT_LOCKED, PERMISSION_CHANGED, MFA_ENROLLED, SESSION_REVOKED, BREAK_GLASS_ACTIVATED |
| `GovernanceDecisionLog` | Every Level-B ALLOW/DENY decision | Medium | export approvals/denials, merge decisions, deletion decisions, break-glass decisions |

Common fields across all four: `actorId`, `action`, `resourceType`, `resourceId`, `patientId?`, `timestamp`, `outcome`, `riskLevel?`, `reason?`, `correlationId` (ties a request across logs), `ip?`, `userAgent?`, and a **minimal** before/after diff (changed fields only, and only up to the field's classification — a diff on a HIGHLY_SENSITIVE_HEALTHCARE field logs *that it changed*, with values only when strictly needed for audit utility, not a blanket dump). This directly avoids the "don't duplicate PHI into logs" requirement while keeping logs useful.

All four tables get the same DB-role write-only protection described in the original document (application role cannot UPDATE/DELETE; only migration tooling can).

---

## 6. Break-Glass (revised)

```
BreakGlassEvent
  id
  actorId
  patientId
  reason              (required, free text, min length enforced)
  scopeGranted         (explicit resource types/purposes — never "everything")
  activatedAt
  expiresAt            (short, configurable TTL — access auto-expires)
  status                ACTIVE | EXPIRED | REVOKED
  securityEventId       → SecurityEvent (BREAK_GLASS_ACTIVATED, fired immediately)

BreakGlassReview
  id
  breakGlassEventId    → BreakGlassEvent
  reviewedBy
  reviewedAt
  outcome               JUSTIFIED | UNJUSTIFIED | NEEDS_FOLLOWUP
  notes
```

Activation flow: authenticated actor → explicit "Break Glass" action (not an implicit fallback of a denied request) → mandatory reason → system computes `scopeGranted` as the **minimum** resource set implied by the stated reason/patient context (e.g., emergency-room access implies current vitals/allergies/active medications, not the patient's entire multi-year record) → time-boxed grant → `SecurityEvent` fired → optional real-time alert to SECURITY_ADMIN (configurable) → every access made under the grant is a `GovernanceDecisionLog` entry tagged with the `BreakGlassEvent` id → grant expires automatically → queued for `BreakGlassReview`. This replaces any notion of `if (emergency) allowEverything()` with a scoped, reviewable, expiring grant — consistent with the original prohibition, now with concrete entities to enforce it.

---

## 7. Clinical Record Versioning (revised)

General versioning pattern applied to `ClinicalNote`, `Diagnosis`/`MedicalRecord` entries, `Prescription`, `LabResult`, and `RadiologyReport`:

```
<Entity>            — current/canonical row, always reflects latest finalized state
<Entity>Version      — id, entityId, versionNumber, snapshot(JSON or mirrored columns),
                       changedBy, changeReason, changedAt, changeType (CORRECTION | AMENDMENT)
```

Rule enforced at the service layer (not just convention): once an entity is `FINALIZED` (e.g., a verified lab result, a signed clinical note), an update never overwrites the row in place. Instead: the current state is snapshotted into `<Entity>Version`, the canonical row is updated with the correction, and `changedBy`/`changeReason`/`changedAt` are mandatory on that version row. The original submitter, the corrector, and the full chain remain queryable. Draft/unfinalized states (e.g., a lab result still `PENDING` before verification) can be edited in place without versioning overhead — versioning triggers at the finalization boundary, not on every keystroke.

This is implemented as a small shared helper (`withVersioning(entity, update, actor, reason)`) used by each affected service, rather than five bespoke implementations, so the correction-integrity guarantee is consistent across clinical note, diagnosis, prescription, lab result, and radiology report.

---

## 8. API / Data Access Security (revised — DTO layer made explicit)

**Rule, now stated as an architectural constraint, not just a guideline:** repositories return Prisma models; **services never return Prisma models to a Server Action/Route Handler boundary** — they return DTOs assembled by a mapper that consults the actor's permission/scope and the field-classification map (Section 4).

```
Repository (Prisma model)
   → Service (business logic, operates on full model internally)
        → Mapper (actor + classification-aware)
             → DTO (PatientPrivateDTO | PatientAdministrativeDTO | PatientClinicalDTO | PatientBillingDTO | ...)
                  → Server Action / Route Handler response
```

Example: a `Patient` fetched for a **Receptionist** maps to `PatientAdministrativeDTO` (name, contact, appointment history — no diagnosis field even present in the type). The same underlying row fetched for the **treating Doctor** maps to `PatientClinicalDTO` (adds diagnosis, allergies, clinical notes references). The **Accountant** gets `PatientBillingDTO` (name + billing-relevant fields only). This makes over-disclosure a compile-time-visible mistake (wrong DTO type used) rather than a runtime hope that the UI "just doesn't show" a field that was actually sent to the browser.

---

## 9. Governance Decision Matrix (expanded)

| # | Operation | Classification | Scope check | Risk | MFA | Re-auth | Approval | Reason | Audit |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Patient profile view (administrative fields) | CONFIDENTIAL | Facility/assigned | LOW | No | No | No | No | AccessLog |
| 2 | Patient clinical record view | HIGHLY_SENSITIVE | Assigned/self | MEDIUM–HIGH | No | No | No | No | AccessLog + GovernanceDecisionLog |
| 3 | Doctor viewing assigned patient | HIGHLY_SENSITIVE | Assigned | MEDIUM | No | No | No | No | AccessLog |
| 4 | Doctor viewing unassigned patient | HIGHLY_SENSITIVE | Out of scope | — | — | — | — | Yes (if allowed at all) | DENY by default; only via Break-Glass or explicit temp-assignment, both audited |
| 5 | Receptionist viewing patient | CONFIDENTIAL only (via Administrative DTO) | Facility | LOW | No | No | No | No | AccessLog |
| 6 | Pharmacist viewing prescription | HIGHLY_SENSITIVE (prescription only) | Facility/dispense queue | MEDIUM | No | No | No | No | AccessLog |
| 7 | Accountant viewing billing | CONFIDENTIAL | Facility | LOW | No | No | No | No | AccessLog |
| 8 | Lab technician entering result | HIGHLY_SENSITIVE | Assigned order | MEDIUM | No | No | No | No | AuditLog |
| 9 | Lab result verification | HIGHLY_SENSITIVE | Facility/qualified verifier | HIGH | No | Optional (policy) | No | No | AuditLog + GovernanceDecisionLog |
| 10 | Radiology report verification | HIGHLY_SENSITIVE | Facility/qualified verifier | HIGH | No | Optional (policy) | No | No | AuditLog + GovernanceDecisionLog |
| 11 | Patient export (single, own or assigned) | HIGHLY_SENSITIVE | Self/assigned | MEDIUM–HIGH | Recommended | No | No | Yes | GovernanceDecisionLog |
| 12 | Bulk patient export | HIGHLY_SENSITIVE | Facility+ | CRITICAL | Yes | Yes | Yes | Yes | GovernanceDecisionLog + SecurityEvent alert |
| 13 | Medical record export | HIGHLY_SENSITIVE | Assigned/self | HIGH | Yes | Recommended | No | Yes | GovernanceDecisionLog |
| 14 | Patient merge | CONFIDENTIAL+HIGHLY_SENSITIVE | Facility | CRITICAL | Yes | Yes | Yes | Yes | AuditLog + GovernanceDecisionLog |
| 15 | Patient deletion/archive | HIGHLY_SENSITIVE | Facility | HIGH–CRITICAL | Yes | Yes | Yes (delete) | Yes | AuditLog + GovernanceDecisionLog |
| 16 | Role modification | INTERNAL (system) | Organization | CRITICAL | Yes | Yes | Yes | Yes | SecurityEvent + AuditLog |
| 17 | Permission modification | INTERNAL (system) | Organization | CRITICAL | Yes | Yes | Yes | Yes | SecurityEvent + AuditLog |
| 18 | Break-glass activation | HIGHLY_SENSITIVE | Emergency, scoped | CRITICAL | Recommended | No (would defeat urgency) | No (pre-approved by role) | Yes | SecurityEvent + GovernanceDecisionLog + mandatory review |
| 19 | Consent modification | CONFIDENTIAL (policy) | Self/authorized rep | MEDIUM–HIGH | No | No | No | Optional | AuditLog |
| 20 | Legal hold | INTERNAL (system) | Organization | CRITICAL | Yes | Yes | Yes | Yes | SecurityEvent + AuditLog |
| 21 | Retention policy modification | INTERNAL (system) | Organization | CRITICAL | Yes | Yes | Yes | Yes | SecurityEvent + AuditLog |

Rows 1, 3, 5, 6, 7, 8 run the Level A fast path (with mandatory AccessLog per the Section 3 floor); everything else routes through Level B. Row 4 illustrates that "governance" sometimes resolves to an outright deny rather than a set of controls — the matrix captures both outcomes, not only the allow-with-controls case.

---

## Revised Decisions

- Facility hierarchy (`Organization → Facility → Department`) implemented in schema and `ActorContext` now, with v1 seeded as exactly one org/facility — no isolation middleware yet, but no rewrite needed to add it.
- `PatientRepresentative` is a first-class entity and access path from Phase 0 onward; representative access is always evaluated as a distinct, audited actor relationship — never a shared login.
- Governance runs as two levels (A/B) gated by a central, permission-protected policy registry, not per-feature judgment; all sensitive reads still produce at least an `AccessLog` entry regardless of level.
- Data classification is field-level, driving DTO shaping, masking, and export filtering now, with encryption-at-rest as a clearly targeted (not yet built) future step.
- Audit is split into four purpose-built logs (`AuditLog`, `AccessLog`, `SecurityEvent`, `GovernanceDecisionLog`) with minimal-PHI-in-logs as an enforced convention.
- Break-glass is entity-backed (`BreakGlassEvent`/`BreakGlassReview`), time-boxed, scoped, and always followed by review.
- Clinical entities use a finalize-then-version pattern via a shared helper, not five bespoke implementations.
- No Prisma model ever crosses the service → client boundary; DTO mappers are the only path out.

## Revised Data Model Additions

`PatientRepresentative`, `BreakGlassEvent`, `BreakGlassReview`, `ClinicalNoteVersion`, `MedicalRecordVersion`/entry-level versioning, `PrescriptionVersion`, `LabResultVersion`, `RadiologyReportVersion`, `SecurityEvent`, `GovernanceDecisionLog` (splitting what was previously a single conceptual `AuditLog`), and `organizationId`/`facilityId`/`departmentId` columns added across operationally significant tables. `Patient` (and other sensitive resources) gain a field-classification map in code rather than a schema change per se.

## Newly Discovered Risks

| Risk | Impact | Mitigation direction |
|---|---|---|
| Policy registry (Section 3) becomes a single point of failure if misconfigured (a HIGH resource accidentally mapped to Level A) | Under-governed sensitive access | Registry changes are themselves a permissioned, audited action (`governance.policy.update`); Phase 5 acceptance includes a test asserting every HIGHLY_SENSITIVE_HEALTHCARE resource/action defaults to Level B unless explicitly and auditably overridden |
| DTO layer proliferation (many DTO variants per resource) increases maintenance surface | Slower feature development, risk of a missed DTO variant defaulting to "too permissive" | Start with a small, deliberate DTO set per sensitive resource (administrative/clinical/billing, not one per role); add variants only when a real disclosure difference requires it |
| Representative `scopeConfig` defaults, if too permissive out of the box, could under-protect minors' records | Privacy risk | Default `scopeConfig` ships conservative (allow-list, not deny-list) and is reviewed explicitly in the Phase 5 acceptance criteria before any representative-facing UI ships in a later phase |
| Versioning helper adds write-path complexity to five clinical entities simultaneously | Integration risk in Phase 10–13 | Build and test the shared `withVersioning` helper once, in isolation, before wiring it into any specific feature service |
| Four-way audit log split increases query complexity for a unified "show me everything about this incident" view | Slower incident investigation | `correlationId` ties related entries across all four logs; a Phase 18/19 reporting view can join across them rather than requiring investigators to query four tables by hand |

---

## PHASE 0 — APPROVED

All required architectural corrections from the review are incorporated above. This document, together with the unchanged sections of the original `PHASE-0-ARCHITECTURE.md`, constitutes the approved Phase 0 baseline for the project.

**STOP — Phase 1 will not begin until you send "START PHASE 1".**
