import type { Metadata } from "next";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

/**
 * Internal-only route group for QA/design-review tooling. Not linked from
 * any navigation — reachable only via direct URL. Excluded from search
 * indexing. Consider gating behind an internal-only permission once
 * authentication ships (Phase 3) rather than relying on obscurity alone.
 */
export default function DevLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-background">{children}</div>;
}
