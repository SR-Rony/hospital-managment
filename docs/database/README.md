# Database — Phase 1 Foundation

Full ERD and design rationale: see `docs/architecture/PHASE-0-ARCHITECTURE.md`
(Section 3) and `PHASE-0-ARCHITECTURE-REVISED.md` (Section 1, organization
hierarchy) for the complete, approved model. This document covers only
what's actually implemented in `prisma/schema.prisma` as of Phase 1.

## Implemented models

**Organizational hierarchy**
- `Organization` → `Facility` → `Department`
- v1 is seeded with exactly one Organization and one Facility (see
  `prisma/seed.ts`), but every table below carries `facilityId` so the
  system can scale to multiple facilities without a schema rewrite (per
  the approved Phase 0 revision).

**Identity & RBAC**
- `User` — single identity table (never a parallel identity system per
  role)
- `Role`, `Permission`, `UserRole`, `RolePermission` — the permission
  model backing `can()` (`src/lib/permissions/can.ts`). Role/permission
  keys are documented in `src/config/roles.ts` and
  `src/config/permissions.ts`.

**Profile foundations** (thin — extended in later phases)
- `Patient`, `Doctor`, `Staff` — 1:1 profile extensions of `User`. Clinical
  and operational fields (medical history, schedules, employment details,
  etc.) are added in Phases 7/8.

## Explicitly NOT in Phase 1

Per the Phase 1 scope instruction, the following are documented in the
approved architecture but **not yet implemented** in the schema:
`Appointment`, `MedicalRecord`, `Prescription`, pharmacy/lab/radiology
tables, `Admission`/`Bed`, `Invoice`/`Payment`, `Notification`, `Message`,
`Consent`, `AuditLog`/`AccessLog`/`SecurityEvent`/`GovernanceDecisionLog`,
`PatientRepresentative`, `BreakGlassEvent`, and clinical versioning tables.
These are added in their respective phases per `docs/architecture/phases.md`.

## Conventions

- **IDs**: `cuid()` (collision-resistant, sortable, URL-safe)
- **Timestamps**: `createdAt` (default `now()`), `updatedAt` (`@updatedAt`)
- **Soft deletion**: `deletedAt DateTime?` on records with clinical/financial
  significance; hard deletion reserved for genuinely non-sensitive rows
- **Indexes**: facility/department/status fields used in scope filtering
  are indexed; unique constraints enforce business identifiers (email,
  role/permission keys, patient/doctor/staff numbers)

## Generating and migrating

```bash
npx prisma generate    # generates the client to src/generated/prisma
npx prisma migrate dev # creates and applies a migration locally
npm run prisma:seed    # seeds synthetic org/facility/department/role/permission data
```

See the root `README.md` "Known environment-specific limitation" section
for why `prisma generate` requires normal network access and cannot run in
network-restricted sandboxes.
