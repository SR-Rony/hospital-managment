import type { Metadata } from "next";
import { PortalOverview } from "@/components/layouts/portal-overview";

export const metadata: Metadata = { title: "Radiology" };

export default function Page() {
  return (
    <PortalOverview
      portalLabel="Radiology"
      description="Radiology orders, imaging, and reports."
      upcomingPhase="Phase 13"
    />
  );
}
