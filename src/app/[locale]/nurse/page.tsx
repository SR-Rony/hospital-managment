import type { Metadata } from "next";
import { PortalOverview } from "@/components/layouts/portal-overview";

export const metadata: Metadata = { title: "Nurse" };

export default function Page() {
  return (
    <PortalOverview
      portalLabel="Nurse"
      description="Assigned patients, vitals, and care tasks."
      upcomingPhase="Phase 10"
    />
  );
}
