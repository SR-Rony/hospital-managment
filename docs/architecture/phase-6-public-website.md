# Public Website — Phase 6

## Environment incident during this phase

Partway through this phase, the sandbox's working directory (`/home/claude`)
was reset by the tool environment, losing the accumulated project files
built up over Phases 1-5. This was not a data-loss event for you: the
packaged deliverables for every prior phase were already saved to the
persistent `/mnt/user-data/outputs/` mount and had already been handed to
you. I restored the project from the last delivered archive
(`hospital-platform-phase5.tar.gz`), verified it was genuinely intact
(schema, all governance modules, all services present), and re-did this
phase's work on that restored base. Verification below is against the
restored-and-rebuilt project, not assumed from memory.

## A defect found and fixed (not introduced this phase, but caught here)

On inspection, every public page except Home (About, Doctors, Departments,
Services, Appointments, Blog, Contact — all built in Phase 1) had English
text hardcoded directly in JSX instead of routed through next-intl. This
violates the project's own non-negotiable i18n rule ("no hard-coded UI
strings") and specifically undermines this phase's "EN/BN" acceptance
criterion. Fixed by:

- Expanding src/i18n/messages/{en,bn}.json with dedicated namespaces for
  every public page's chrome text (about, doctors, departments, services,
  blog, faq, contact, appointments, seo) — verified programmatically that
  en/bn have identical key sets.
- Rewriting every affected page to use getTranslations (next-intl/server)
  or the Server-Component-compatible useTranslations hook, matching the
  pattern the Home page already used correctly.
- The Home page itself also had a second instance of the same problem
  (hardcoded department/service names in a local object) — fixed
  identically.

## What's implemented

- CMS-ready content layer (src/lib/content/) — departments, doctors,
  services, blog posts, and FAQ items, each with {en, bn} localized fields
  addressed by a stable slug. This is deliberately structured the way
  Phase 17's real CMS (CmsPage/BlogPost/Faq models, per the approved
  schema) will return data, so pages built against this layer don't need
  rework when that swap happens — only the internals of these modules
  change.
- Dynamic detail pages: /departments/[slug], /doctors/[slug], /blog/[slug]
  — each with generateStaticParams, per-page generateMetadata (title,
  description, OpenGraph, Twitter, canonical URL), breadcrumbs, and
  JSON-LD structured data (MedicalSpecialty, Physician, BlogPosting
  respectively).
- FAQ page (new — was in the original folder structure but not built in
  Phase 1) with an accessible accordion (new Radix-based Accordion
  component) and FAQPage JSON-LD.
- SEO infrastructure: sitemap.ts (all static + dynamic routes across both
  locales — 52 URLs), robots.ts (excludes portals, auth pages, and the
  dev-only design-system route from indexing), metadataBase + default
  OpenGraph/Twitter metadata on the locale layout, Hospital JSON-LD on the
  homepage.
- Home page now links to real detail pages instead of static listing
  pages, and pulls its featured departments/services from the same content
  layer instead of a separate hardcoded list.

## A real lint bug caught and fixed properly (not suppressed)

Resolving an icon from a string key (resolveIcon(iconKey)) and assigning
it to a local const Icon variable before rendering <Icon /> trips React's
static-components check — it can't verify the returned reference is
stable across renders, even though resolveIcon always returns one of a
fixed set of module-level components. Fixed properly (not just
suppressed) by extracting a ContentIcon component using
React.createElement instead of JSX for the dynamic element, which
sidesteps the ambiguity the lint rule can't resolve. Applied consistently
across every page that resolves a content-layer icon, rather than
patching one call site.

## Verification performed for Phase 6

- npm run typecheck — 0 errors on first pass
- npm run lint — 0 errors after two real fixes (unused eslint-disable
  comments where the rule wasn't actually active, and the
  static-components issue above)
- npm run format — clean
- npm run test — 141/141 passing (134 carried over + 7 new: content layer
  integrity — unique slugs, doctor-to-department referential integrity,
  en/bn completeness for every localized field, valid blog post dates)
- npm run build — succeeds, 104 pages generated (includes
  generateStaticParams for every department/doctor/blog slug)
- Production server boot: every new content page (FAQ, department detail,
  doctor detail, blog detail) returns 200 in both en and bn; an unknown
  slug correctly 404s; robots.txt correctly excludes portal/auth/dev
  routes; sitemap.xml contains all 52 expected URLs; Bangla content
  renders correctly on detail pages; JSON-LD is present
