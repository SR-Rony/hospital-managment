import type { Metadata } from "next";
import { PortalOverview } from "@/components/layouts/portal-overview";

export const metadata: Metadata = { title: "Pharmacy" };

export default function Page() {
  return (
    <PortalOverview
      portalLabel="Pharmacy"
      description="Prescription dispensing and medicine inventory."
      upcomingPhase="Phase 11"
    />
  );
}
