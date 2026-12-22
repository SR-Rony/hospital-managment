/**
 * Public-site content layer.
 *
 * This module (and its siblings in src/lib/content/) is deliberately
 * structured the way a real CMS would return data — localized fields
 * keyed by locale, content addressed by a stable slug — even though it's
 * static/code-defined for v1, not database-backed. Phase 17 (CMS) swaps
 * these modules' internals for real `CmsPage`/`BlogPost`/`Faq` queries
 * (per the Phase 0 schema) without changing the shape callers consume, so
 * pages built against this layer now don't need rework later.
 *
 * All content is synthetic/demo, per the project's data rules.
 */
import type { AppLocale } from "@/i18n/routing";

export interface LocalizedText {
  en: string;
  bn: string;
}

export function localize(text: LocalizedText, locale: AppLocale): string {
  return text[locale] ?? text.en;
}
