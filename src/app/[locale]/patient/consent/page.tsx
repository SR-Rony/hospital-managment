import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { requireActor } from "@/lib/auth/session";
import { consentService } from "@/server/services/consent.service";
import { ConsentToggle } from "@/features/governance/consent-toggle";
import { EmptyState } from "@/components/shared/empty-state";
import { ShieldQuestion } from "lucide-react";

export const metadata: Metadata = { title: "Consent" };

export default async function ConsentPage() {
  const actor = await requireActor();
  const patientId = actor.patientId;

  if (!patientId) {
    return (
      <EmptyState
        icon={ShieldQuestion}
        title="No patient profile"
        description="Consent management is only available for patient accounts."
      />
    );
  }

  const consents = await consentService.listForPatient(actor, patientId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Consent</h1>
        <p className="text-muted-foreground">
          Control how your information is used. You can change these at any time.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Consent preferences</CardTitle>
          <CardDescription>
            Each change is recorded with a timestamp for your records.
          </CardDescription>
        </CardHeader>
        <CardContent className="divide-y divide-border">
          {consents.map((consent) => (
            <ConsentToggle key={consent.purpose} patientId={patientId} consent={consent} />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
