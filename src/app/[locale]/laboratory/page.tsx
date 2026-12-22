import type { Metadata } from "next";
import { PortalOverview } from "@/components/layouts/portal-overview";

export const metadata: Metadata = { title: "Laboratory" };

export default function Page() {
  return (
    <PortalOverview
      portalLabel="Laboratory"
      description="Lab orders, sample processing, and results."
      upcomingPhase="Phase 12"
    />
  );
}
