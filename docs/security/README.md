# Security — Phase 1 Foundation

Full security architecture: `docs/architecture/PHASE-0-ARCHITECTURE.md`
Section 12. This document covers what's concretely implemented as of
Phase 1.

## Implemented

- **Security headers** (`next.config.ts`): CSP, HSTS, X-Content-Type-Options,
  X-Frame-Options, Referrer-Policy, Permissions-Policy, applied to every
  route via `headers()`.
- **Environment validation** (`src/config/env.ts`): the process fails to
  start with a clear error if required environment variables (database
  connection, session secret) are missing or malformed — no silent
  fallback to an insecure default.
- **Centralized error handling** (`src/lib/errors.ts`): a typed error
  hierarchy (`ValidationError`, `AuthenticationError`,
  `AuthorizationDeniedError`, `NotFoundError`, `ConflictError`,
  `GovernanceError`) and `toSafeErrorResponse()`, which never leaks stack
  traces or internal messages to the client — only in server-side logs.
- **Request correlation** (`src/lib/observability/correlation-id.ts`,
  wired in `src/proxy.ts`): every request gets an `x-correlation-id`
  header, threaded through `ActorContext` for later phases' audit logging.
- **Secure cookie abstraction** (`src/lib/security/cookies.ts`): httpOnly,
  secure-in-production, sameSite=lax baseline for any cookie the app sets.
- **Rate-limit abstraction** (`src/lib/security/rate-limit.ts`):
  provider-agnostic interface with an in-memory dev implementation:
  swap for Redis-backed in production without changing call sites.
- **Authorization foundation** (`src/lib/permissions/can.ts`,
  `src/lib/permissions/patient-scope.ts`): actor + permission + resource +
  scope evaluation, default-deny on any missing/ambiguous input. Covered by
  20 unit tests (`tests/unit/can.test.ts`, `tests/unit/patient-scope.test.ts`).
- **Import boundary enforcement** (`eslint.config.mjs`): an ESLint rule
  blocks importing the generated Prisma client from anywhere outside
  `src/server/repositories` and its sanctioned wrapper
  `src/lib/db/client.ts` — this is a lint-time check, not just a
  documented convention.

## Explicitly NOT in Phase 1

Password hashing, login/logout, session issuance, OTP/MFA/passkeys,
CSRF token issuance, malware scanning, the full governance engine (risk
scoring, consent, break-glass), and audit log persistence are all
**interfaces/types only** in Phase 1 (see `src/lib/auth/types.ts`,
`src/lib/governance/types.ts`) — concrete implementations ship in Phase 3
(auth) and Phase 5 (governance) respectively.

## Verification performed for Phase 1

- `npm run typecheck` — 0 errors (excluding the generated-client-not-present
  gap documented in the root README)
- `npm run lint` — 0 errors, 0 warnings
- `npm run format` — clean
- `npm run test` — 30/30 unit tests passing, including 12 tests directly
  exercising the authorization (`can()`) logic and 8 exercising patient-scope
  resolution
- `npm run build` — production build succeeds; security headers verified
  present in `next.config.ts` configuration
