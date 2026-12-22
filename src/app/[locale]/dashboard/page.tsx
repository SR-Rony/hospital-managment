import type { Metadata } from "next";
import { PortalOverview } from "@/components/layouts/portal-overview";

export const metadata: Metadata = { title: "Admin" };

export default function Page() {
  return (
    <PortalOverview
      portalLabel="Admin"
      description="Centralized control across every module of the hospital platform."
      upcomingPhase="later phases (Phase 7 onward)"
    />
  );
}
