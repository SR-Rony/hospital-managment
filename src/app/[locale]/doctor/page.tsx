import type { Metadata } from "next";
import { PortalOverview } from "@/components/layouts/portal-overview";

export const metadata: Metadata = { title: "Doctor" };

export default function Page() {
  return (
    <PortalOverview
      portalLabel="Doctor"
      description="Your assigned patients, schedule, and clinical workflows."
      upcomingPhase="Phase 8-10"
    />
  );
}
