import { PortalSidebar } from "./portal-sidebar";
import { PortalTopbar } from "./portal-topbar";
import type { PortalKey } from "@/config/portal-nav";

/**
 * Reusable shell for every staff/patient portal (Admin, Doctor, Patient,
 * Nurse, Reception, Pharmacy, Laboratory, Radiology, Accounting). Each
 * portal route group renders this with its own portal key rather than
 * reimplementing sidebar/topbar chrome per portal.
 *
 * IMPORTANT: this is a Server Component, but PortalSidebar/PortalTopbar
 * are Client Components. We pass only `portalKey` (a plain string) across
 * that boundary and let each client component resolve the full
 * PortalConfig (which contains Lucide icon *component references*, i.e.
 * functions) internally via a direct import — React cannot serialize
 * function values passed as props from a Server to a Client Component, so
 * the config object itself must never cross that boundary.
 *
 * NOTE: this shell does not itself perform authorization — route-level
 * access control is wired up in Phase 3/4 once real authentication and the
 * ActorContext resolver exist. Rendering this layout is not, by itself, a
 * security boundary.
 */
export function PortalShell({
  portalKey,
  children,
}: {
  portalKey: PortalKey;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      <PortalSidebar portalKey={portalKey} />
      <div className="flex min-w-0 flex-1 flex-col">
        <PortalTopbar portalKey={portalKey} />
        <main id="main-content" className="flex-1 bg-secondary/20 p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
