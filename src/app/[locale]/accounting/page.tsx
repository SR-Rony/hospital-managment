import type { Metadata } from "next";
import { PortalOverview } from "@/components/layouts/portal-overview";

export const metadata: Metadata = { title: "Accounting" };

export default function Page() {
  return (
    <PortalOverview
      portalLabel="Accounting"
      description="Invoices, payments, and financial reports."
      upcomingPhase="Phase 15"
    />
  );
}
