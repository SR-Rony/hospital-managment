import type { Metadata } from "next";
import { PortalOverview } from "@/components/layouts/portal-overview";

export const metadata: Metadata = { title: "Patient" };

export default function Page() {
  return (
    <PortalOverview
      portalLabel="Patient"
      description="Your appointments, medical records, prescriptions, and billing."
      upcomingPhase="Phase 7 onward"
    />
  );
}
