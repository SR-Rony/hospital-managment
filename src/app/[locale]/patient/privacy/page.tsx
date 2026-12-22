import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/empty-state";
import { requireActor } from "@/lib/auth/session";
import { privacyRequestService } from "@/server/services/privacy-request.service";
import { PrivacyRequestActions } from "@/features/governance/privacy-request-actions";
import { FileClock, ShieldQuestion } from "lucide-react";

export const metadata: Metadata = { title: "Privacy" };

const TYPE_LABELS: Record<string, string> = {
  DATA_EXPORT: "Data export",
  ACCOUNT_DELETION: "Account deletion",
};

function statusVariant(status: string) {
  if (status === "APPROVED" || status === "COMPLETED") return "success" as const;
  if (status === "DENIED") return "destructive" as const;
  return "warning" as const;
}

export default async function PrivacyPage() {
  const actor = await requireActor();
  const patientId = actor.patientId;

  if (!patientId) {
    return (
      <EmptyState
        icon={ShieldQuestion}
        title="No patient profile"
        description="Privacy requests are only available for patient accounts."
      />
    );
  }

  const requests = await privacyRequestService.listForPatient(actor, patientId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Privacy</h1>
        <p className="text-muted-foreground">
          Request a copy of your data, or request account deletion.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Make a request</CardTitle>
          <CardDescription>
            Data export requests are approved automatically. Deletion requests are reviewed by an
            administrator.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PrivacyRequestActions patientId={patientId} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Your requests</CardTitle>
        </CardHeader>
        <CardContent>
          {requests.length === 0 ? (
            <EmptyState icon={FileClock} title="No requests yet" />
          ) : (
            <ul className="divide-y divide-border">
              {requests.map((request) => (
                <li key={request.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-medium">{TYPE_LABELS[request.type] ?? request.type}</p>
                    <p className="text-xs text-muted-foreground">
                      Requested {new Date(request.requestedAt).toLocaleString()}
                    </p>
                  </div>
                  <Badge variant={statusVariant(request.status)}>{request.status}</Badge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
