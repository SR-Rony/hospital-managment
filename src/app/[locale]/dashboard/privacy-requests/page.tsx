import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/empty-state";
import { requireActor } from "@/lib/auth/session";
import { privacyRequestService } from "@/server/services/privacy-request.service";
import { ResolveRequestButtons } from "@/features/governance/resolve-request-buttons";
import { Inbox } from "lucide-react";

export const metadata: Metadata = { title: "Privacy Requests" };

const TYPE_LABELS: Record<string, string> = {
  DATA_EXPORT: "Data export",
  ACCOUNT_DELETION: "Account deletion",
};

export default async function AdminPrivacyRequestsPage() {
  const actor = await requireActor();
  const requests = await privacyRequestService.listPending(actor);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Privacy Requests</h1>
        <p className="text-muted-foreground">
          Pending patient privacy requests. Data exports are auto-approved; account deletion
          requests need review before the anonymization step is finalized.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pending review</CardTitle>
          <CardDescription>{requests.length} pending</CardDescription>
        </CardHeader>
        <CardContent>
          {requests.length === 0 ? (
            <EmptyState icon={Inbox} title="No pending requests" />
          ) : (
            <ul className="divide-y divide-border">
              {requests.map((request) => (
                <li key={request.id} className="flex items-center justify-between gap-4 py-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{request.patientName}</p>
                      <Badge variant="secondary">{TYPE_LABELS[request.type] ?? request.type}</Badge>
                      {request.decision ? (
                        <Badge variant="outline">{request.decision}</Badge>
                      ) : null}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {request.patientEmail} · Requested{" "}
                      {new Date(request.requestedAt).toLocaleString()}
                    </p>
                  </div>
                  <ResolveRequestButtons requestId={request.id} />
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
