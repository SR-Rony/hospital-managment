# Hospital Platform

A modular, security-first hospital management platform. This repository is
being built phase-by-phase per the approved architecture in
`docs/architecture/`. **This is Phase 1 (Project Foundation)** — most
clinical/operational features described in the long-term product scope are
intentionally not implemented yet. See `docs/architecture/phases.md`.

## Tech stack

- **Frontend**: Next.js 16 (App Router, Turbopack), React 19, TypeScript (strict), Tailwind CSS, Radix UI primitives (shadcn/ui pattern)
- **i18n**: next-intl — English (`en`) and Bangla (`bn`), locale-prefixed routing
- **Backend**: Next.js Server Actions / Route Handlers, a service + repository layered architecture
- **Database**: PostgreSQL via Prisma ORM (v7, Rust-free client)
- **Testing**: Vitest (unit/integration), Playwright (E2E, config only in Phase 1)

## Prerequisites

- Node.js 20+
- A PostgreSQL 15+ instance (local or hosted)

## Getting started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   ```bash
   cp .env.example .env.local
   ```

   Fill in `DATABASE_URL` (a real PostgreSQL connection string) and
   `SESSION_SECRET` (generate with `openssl rand -base64 32`). See
   `.env.example` for the full list and inline documentation of every
   variable. **Never commit `.env.local`.**

3. **Generate the Prisma client**

   ```bash
   npx prisma generate
   ```

   This requires network access to `binaries.prisma.sh` to fetch the
   schema-engine binary. If you're running in a network-restricted
   environment (e.g. certain CI sandboxes or offline containers), this step
   will fail with a 403/connection error — that's an environment
   networking constraint, not a project issue. Run it on a machine with
   normal outbound network access.

4. **Run database migrations**

   ```bash
   npx prisma migrate dev
   ```

5. **Seed synthetic demo data**

   ```bash
   npm run prisma:seed
   ```

   This seeds one Organization, one Facility, a handful of Departments, the
   full Role/Permission catalog, and **one demo patient account** for local
   testing: `demo.patient@example.com` / `DemoPassword123!` (synthetic
   data only — see `prisma/seed.ts`). Staff accounts (Doctor/Nurse/etc.)
   are not self-registrable — see `docs/security/phase-3-authentication.md`.

6. **Start the dev server**

   ```bash
   npm run dev
   ```

   Visit `http://localhost:3000` (redirects to `/en`). Try `/bn` for Bangla.

## Verification commands

Run these before considering any change complete:

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # eslint .
npm run format      # prettier --check .
npm run test        # vitest run
npm run build       # next build (production build)
```

For any change touching routing, Server/Client Component boundaries, or
layouts, also boot a **production** server and hit the actual routes —
`next build` succeeding does not guarantee a dynamic route works at
request time (see `docs/architecture/phase-2-design-system.md` for a case
where it didn't):

```bash
npm run build && npm run start
# in another terminal:
curl -I http://localhost:3000/en/dashboard
```

## Project structure

```
src/
  app/                  Next.js App Router routes
    [locale]/
      (public)/          Public hospital website (home, about, doctors, ...)
      (auth)/             Login (UI foundation only — Phase 3 implements auth)
      (dev)/                Internal QA routes (design-system showcase) — noindex, unlinked
      dashboard/           Admin portal
      doctor/ patient/ nurse/ reception/
      pharmacy/ laboratory/ radiology/ accounting/   Staff/patient portals
    api/health/           Health check endpoint
  components/
    ui/                  Design-system primitives (button, card, dialog, select, form, command, ...)
    shared/               Cross-portal shared components (empty/error states, data table, theme, locale)
    layouts/               Site header/footer, portal shell/sidebar/topbar, command menu
  config/                 Roles, permissions, portal nav — canonical catalogs
  features/               (reserved — feature modules land here from Phase 7 onward)
  i18n/                   next-intl routing/navigation/request config + message catalogs
  lib/
    auth/                 Session/auth interfaces (Phase 3 implements)
    db/                   Prisma client singleton (repository-only import point)
    governance/            Governance engine types (Phase 5 implements)
    permissions/            can() authorization evaluator + patient-scope resolution
    security/               Cookies, rate limiting
    observability/           Structured logger, correlation id
    validation/              Shared Zod schemas, i18n error mapping
    errors.ts               Centralized error types
  server/
    repositories/            Only layer allowed to import the generated Prisma client
    services/                 Business logic; maps repository results to DTOs
    dtos/                     Response shapes returned to the client (never raw Prisma models)
  types/                   ActorContext — the type threaded through every authorization layer
prisma/
  schema.prisma            Phase 1 foundational schema
  seed.ts                  Synthetic demo data seed
tests/
  unit/                    Vitest unit tests
  integration/               (reserved)
  e2e/                        (reserved — Playwright)
  security/                    (reserved)
docs/
  architecture/             Phase 0 architecture documents
  database/                   ERD and schema documentation
  security/                     Security architecture notes
```

## Coding conventions

- **Never import the generated Prisma client outside `src/server/repositories`** (and its sanctioned wrapper `src/lib/db/client.ts`). This is enforced by an ESLint rule. Services return DTOs, never Prisma models.
- **Never call `process.env.X` directly.** Use `src/config/env.ts`, which validates all required variables at startup.
- **Authorization is never client-side-only.** Every sensitive Server Action / Route Handler calls `can()` (`src/lib/permissions/can.ts`) server-side.
- **No hard-coded user-facing strings.** All UI text goes through next-intl translation keys (`src/i18n/messages/*.json`).
- **Every list/table screen** should use the shared `EmptyState`, `ErrorState`, and loading-skeleton components rather than inventing new ones.

## Known environment-specific limitation (Phase 1)

`prisma generate` was not runnable inside the sandboxed container used to
build this phase, because that container's network egress allowlist does
not include `binaries.prisma.sh` (only package registries and a few other
domains are reachable). This means:

- The generated Prisma client (`src/generated/prisma/`) is **not** checked
  into this repository — it's gitignored and must be generated locally.
- `/api/health`'s database check, and any repository code, will not run
  until you run `npx prisma generate` in an environment with normal network
  access.
- Every other part of the codebase — all UI routes, the full `next build`,
  `tsc --noEmit`, `eslint`, `prettier`, and all 30 Vitest unit tests — was
  verified successfully in the sandboxed build environment. A temporary,
  clearly-marked type stub for the generated client was used only to
  confirm the rest of the codebase's types were sound, then deleted before
  final delivery (it is not part of this repository).

This is documented in detail in `docs/deployment/known-issues.md`.
