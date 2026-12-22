# RBAC & Authorization — Phase 4

## What's implemented

- **Portal-level role enforcement** (`src/lib/permissions/require-portal.ts`,
  `requirePortalAccess()`): every portal layout now checks the actor's
  roles against `PORTAL_ALLOWED_ROLES` (`src/config/portal-nav.ts`), not
  just "is someone logged in" (that was Phase 3's gap, now closed). A
  denied attempt is logged (`PORTAL_ACCESS_DENIED`) and redirects to a real
  `/forbidden` page — not a silent bounce to `/login`, which would be
  confusing for an authenticated user who simply has the wrong role.
- **Least-privilege portal matrix**: each portal is reachable only by its
  designated role(s) plus `SUPER_ADMIN` (org-wide support/oversight).
  `ADMIN`/`SECURITY_ADMIN` are scoped to the admin portal only — not
  granted blanket access to clinical portals. Documented as an assumption
  (the master spec didn't specify this) in `src/config/portal-nav.ts`.
- **Admin: Users** (`/dashboard/users`) — list, search, suspend/reactivate,
  and manage role assignments per user, all governance-checked via `can()`.
- **Admin: Roles** (`/dashboard/roles`) — view every role and toggle which
  permissions it grants. `SUPER_ADMIN`'s permission set is intentionally
  **not editable** through this UI (see safety rationale below).
- **Admin: Permissions** (`/dashboard/permissions`) — read-only reference
  of the full permission catalog, grouped by resource.
- **Safety guards**: an actor cannot suspend or revoke their own
  `SUPER_ADMIN` role; the last remaining `SUPER_ADMIN` cannot be demoted.
- **Extended `SecurityEvent`** with role/permission/access-control event
  types (`ROLE_PERMISSIONS_CHANGED`, `USER_ROLE_ASSIGNED`, `USER_SUSPENDED`,
  `PORTAL_ACCESS_DENIED`, etc.) — matches the approved Phase 0 governance
  model, whose own `SecurityEvent` examples explicitly include "permission
  changes."

## Deliberately out of scope

Custom role creation/deletion is not built — the fixed role catalog from
Phase 1 already covers every role the master spec lists, so "edit
permission grants per existing role" delivers the acceptance criteria
without building a larger feature (key validation, assignment migration,
etc.) nothing currently needs. Resource-level authorization (e.g. "can
this doctor see this specific patient") is still `can()` +
`resolvePatientScope()`, exercised once patient-linked features exist
(Phase 7+) — Phase 4 only answers "does this actor's role belong in this
portal at all."

## Bugs caught during this phase (both real, both fixed)

1. **Stale hand-maintained type**: `SecurityEvent`'s repository re-declares
   the Prisma enum as a TS union (documented reason: can't confirm the
   generated client's export path without running `prisma generate` in
   this sandbox). Adding new enum values to the schema and forgetting to
   update this union would have silently type-checked wrong — it did,
   until `tsc` caught the mismatch immediately. Flagged in the repository
   file for anyone touching `SecurityEventType` again.
2. **Lint rule I tightened this phase caught my own Phase 1 code**:
   extending the `no-restricted-imports` rule to also block importing the
   Prisma client singleton (`@/lib/db/client`) outside repositories caught
   `/api/health` (written in Phase 1) importing it directly. Fixed by
   adding `health.repository.ts`.
3. **Process gap, not a code bug**: added two new test files after running
   `tsc --noEmit`, then ran only `vitest` (which doesn't type-check —
   esbuild strips types without checking them) and declared things clean.
   `next build`'s own TypeScript pass caught two real type errors in the
   new tests that a plain `tsc --noEmit` run — had I re-run it — would
   also have caught. Fixed the underlying issue properly (tightened
   `DEFAULT_ROLE_PERMISSIONS`'s type from `Record<string, ...>` to
   `Record<RoleKey, ...>`, turning "every role has a permission bundle"
   into a compile-time guarantee instead of only a runtime test) rather
   than just patching the test. Lesson: `vitest` passing is never a
   substitute for re-running `tsc --noEmit` after adding files.

## Known limitation of this verification environment

This sandbox has no live PostgreSQL connection, so the full "authenticated
user with the wrong role gets redirected to `/forbidden`" flow could not
be exercised end-to-end through a real browser session here — that
requires an actual DB-backed session cookie. What *was* verified live:
production server boot, unauthenticated requests to every portal route
correctly 307-redirecting to `/login`, and the `/forbidden` page itself
rendering. The role-matching logic that decides `/login` vs `/forbidden`
vs allow is covered by 12 dedicated unit tests
(`tests/unit/portal-access.test.ts`). Run the full flow with a real
database (see root README) to exercise it end-to-end.

## Verification performed for Phase 4

- `npm run typecheck` — 0 errors (same documented Prisma-client gap)
- `npm run lint` — 0 errors, 0 warnings (including the newly-tightened
  Prisma-singleton-import rule)
- `npm run format` — clean
- `npm run test` — **87/87 passing** (70 carried over + 17 new: portal
  access matrix, RBAC catalog consistency)
- `npm run build` — succeeds, 29 routes, including Next's own stricter
  TypeScript pass (which is stricter than a bare `tsc --noEmit` in some
  respects — see bug #3 above)
- **Production server boot**: every portal route without a session
  correctly 307-redirects to `/login`; `/forbidden` renders correctly
