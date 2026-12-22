import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { requireActor } from "@/lib/auth/session";
import { assertCan } from "@/lib/permissions/can";
import { listRegistryEntries } from "@/lib/governance/policy-registry";

export const metadata: Metadata = { title: "Governance" };

export default async function GovernancePage() {
  const actor = await requireActor();
  assertCan(actor, { permission: "governance.policy.view" });

  const entries = listRegistryEntries();
  const levelA = entries.filter((e) => e.level === "A");
  const levelB = entries.filter((e) => e.level === "B");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Governance</h1>
        <p className="text-muted-foreground">
          The policy registry determines which operations run the full governance pipeline
          (classification, risk scoring, required controls, audit logging) versus standard
          authorization alone. This is a read-only reference for v1 — see
          docs/security/phase-5-governance.md for the rationale.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Level A — Standard authorization</CardTitle>
            <CardDescription>
              Authentication → permission → scope. Low-risk operations.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {levelA.map((entry) => (
              <div key={entry.key} className="flex items-center justify-between text-sm">
                <span className="font-mono text-xs">{entry.key}</span>
                <Badge variant="secondary">A</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Level B — Full governance</CardTitle>
            <CardDescription>
              Adds classification, purpose, risk, required controls, and audit logging.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {levelB.map((entry) => (
              <div key={entry.key} className="flex items-center justify-between text-sm">
                <span className="font-mono text-xs">{entry.key}</span>
                <Badge variant="warning">B</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
