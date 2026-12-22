import type { Metadata } from "next";
import { PortalOverview } from "@/components/layouts/portal-overview";

export const metadata: Metadata = { title: "Reception" };

export default function Page() {
  return (
    <PortalOverview
      portalLabel="Reception"
      description="Patient registration, scheduling, and check-in/out."
      upcomingPhase="Phase 9"
    />
  );
}
