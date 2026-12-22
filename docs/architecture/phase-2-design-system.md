# Design System — Phase 2

Full visual/token rationale: `docs/architecture/PHASE-0-ARCHITECTURE.md`
Section 15. This document tracks what's concretely implemented.

## Component inventory (`src/components/ui/`)

Button, Card, Badge, Input, Textarea, Select, Checkbox, RadioGroup, Switch,
Label, Progress, Skeleton, Alert, Tabs, Dialog, Drawer, DropdownMenu,
Popover, Tooltip, Avatar, Breadcrumb, Pagination, Command (⌘K palette),
Form (react-hook-form wrapper), Toaster (Sonner).

## Shared/cross-portal components (`src/components/shared/`)

`EmptyState`, `ErrorState`, loading skeleton patterns
(`CardGridSkeleton`, `TableSkeleton`, `StatCardSkeleton`), `DataTable`
(generic TanStack Table v8 wrapper — sorting, pagination, optional column
search — the single table implementation every future list screen reuses),
`ThemeProvider`/`ThemeToggle`, `LocaleSwitcher`, `PageHeader`,
`PulseDivider` (signature visual motif).

## Layout components (`src/components/layouts/`)

`SiteHeader`/`SiteFooter` (public site), `PortalShell`/`PortalSidebar`/`PortalTopbar`/`PortalOverview`
(shared chrome for all 9 staff/patient portals), `CommandMenu` (global ⌘K navigation).

## QA verification

`/en/design-system` (and `/bn/design-system`) renders every component above
in one place — a noindex, unlinked route reachable only by direct URL, used
to visually confirm light/dark theming, EN/BN layout, and responsive
behavior together rather than trusting each component in isolation.

## A real bug this phase caught (and why it matters for later phases)

`PortalConfig` objects contain Lucide icon **component references**
(functions). Early in Phase 2, these were passed as a prop from a Server
Component (`layout.tsx`) into Client Components (`PortalSidebar`/`PortalTopbar`).
React cannot serialize functions across the Server→Client boundary, so
every portal route 500'd — but only at request time, not at `next build`
time, since those routes are dynamic and the build never actually renders
them.

**Fix**: only the portal *key* (a string) crosses the boundary; each
client component resolves the full config (icons included) via a direct
import. **Lesson for later phases**: any data object containing component
references, class instances, functions, or other non-serializable values
must never be passed as a prop from a Server Component into a Client
Component — pass an identifier and resolve the rich value inside the
client boundary instead. `next build` succeeding is not sufficient
evidence that a dynamic route actually works; this phase's verification
now includes booting a production server (`next start`) and curling every
route, not just running the build.

## Verification performed for Phase 2

- `npm run typecheck` — 0 errors (same one documented, environment-specific
  Prisma-client gap as Phase 1)
- `npm run lint` — 0 errors, 0 warnings
- `npm run format` — clean
- `npm run test` — **42/42** unit tests passing (30 carried over from
  Phase 1 + 12 new component-level tests using React Testing Library)
- `npm run build` — production build succeeds, 40 routes
- **Production server boot** (`next start`) with every public, auth, and
  portal route curled directly — all return 200 (this is what caught the
  bug above; `next build` alone did not)
- Bangla locale spot-checked on both public and portal routes
