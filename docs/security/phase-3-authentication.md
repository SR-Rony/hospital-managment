# Authentication — Phase 3

## What's implemented

- **Register** — public self-registration creates a **PATIENT** account only
  (see "Assumption" below). Sends an email-verification link (dev provider
  logs it to the server console — see `src/lib/email/provider.ts`).
- **Login** — email + password, Argon2id verification, redirects to the
  actor's home portal based on role (`resolvePortalPathForRoles` in
  `src/config/portal-nav.ts`).
- **Logout** — revokes the current DB session and clears the cookie.
- **Email verification** — single-use, hashed, 24-hour token.
- **Forgot / reset password** — single-use, hashed, 1-hour token.
  `requestPasswordReset` always returns success regardless of whether the
  email exists, to prevent account enumeration.
- **Change password** (authenticated) — requires the current password;
  revokes every other active session on success.
- **Session management** — DB-backed sessions (`Session` table), not
  stateless JWTs, so individual or bulk revocation is a real DB operation,
  not a workaround. Session tokens are stored only as a SHA-256 hash.
- **Session revocation** — single session (logout), or all sessions
  (password change/reset).
- **Account lockout** — 5 failed attempts locks the account for 15 minutes
  (`src/lib/auth/lockout-policy.ts`, pure functions, fully unit tested).
- **Rate limiting** — applied to login/register/forgot-password via the
  Phase 1 `authRateLimiter` abstraction, keyed per action+email+IP.
- **Security activity** — `SecurityEvent` table + `/patient/security` page
  showing the last 10 events (login/logout/lockout/password changes) for
  the signed-in user.
- **Protected routes** — every portal layout (`dashboard`, `doctor`,
  `patient`, `nurse`, `reception`, `pharmacy`, `laboratory`, `radiology`,
  `accounting`) calls `requireActor()` and redirects to `/login` if there's
  no valid session. **Verified with a real production-server boot**, not
  just a successful build (see `docs/architecture/phase-2-design-system.md`
  for why that distinction matters).

## Explicitly NOT in Phase 3

MFA/OTP/authenticator apps/passkeys — the `AuthProvider`/`AuthFactorType`
interfaces from Phase 1 remain the extension point, but no concrete factor
beyond password is implemented. **Role/permission-based authorization**
(RBAC enforcement per portal/route) is Phase 4 — Phase 3's route guard only
checks "is there a valid session," not "is this the right role for this
portal." Every authenticated user can currently reach every portal shell;
this is a known, intentional, and documented gap closed in Phase 4.

## Key security decisions

- **Argon2id** via `@node-rs/argon2` (napi-rs prebuilt binary, no native
  build toolchain required) with OWASP-baseline parameters (19 MiB memory,
  2 iterations).
- **Sessions and verification tokens are never stored in raw form** — only
  their SHA-256 hash — so a database read alone can't be used to hijack a
  session or consume a reset/verification link.
- **User-enumeration prevention**: login, registration-conflict, and
  password-reset-request paths all return generic messages that don't
  reveal whether a given email is registered.
- **No raw Prisma objects returned from Server Actions** — `auth.service.ts`
  returns only `{ userId }`/`{ userId, status }`, never the User row.
- Argon2 hash comparison never falls through to "allowed" on error — see
  `verifyPassword`'s catch block, which fails closed.

## Assumption (per the Phase 0 "ambiguous requirement" rule)

Public self-registration creates **PATIENT** accounts only. Staff accounts
(Doctor/Nurse/Receptionist/Pharmacist/etc.) are provisioned by an
administrator — a public registration form should not be able to grant
clinical or operational access. Admin-side staff provisioning UI is built
in Phase 7/8; until then, staff accounts can only be created directly in
the database (e.g. via `prisma studio` for local development).

## Database changes

New models: `Session`, `VerificationToken` (+ `VerificationTokenType`
enum), `SecurityEvent` (+ `SecurityEventType` enum). `User` gained
`failedLoginAttempts` and `lockedUntil`.

## Verification performed for Phase 3

- `npm run typecheck` — 0 errors (same documented Prisma-client gap)
- `npm run lint` — 0 errors, 0 warnings
- `npm run format` — clean
- `npm run test` — **70/70 passing** (42 carried over + 28 new: lockout
  policy, token generation/hashing, Argon2id password hashing/verification,
  and auth Zod schema validation)
- `npm run build` — succeeds, 25 App Router routes
- **Production server boot**, every route curled directly:
  - Public/auth pages (`/`, `/login`, `/register`, `/forgot-password`,
    `/reset-password` with/without token, `/verify` with/without token,
    `/design-system`) — all 200, no server errors
  - All 9 portal routes **without a session** — all correctly 307-redirect
    to `/login` (this is the real, working authentication gate)
