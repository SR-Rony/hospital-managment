import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChangePasswordForm } from "@/features/auth/change-password-form";
import { EmptyState } from "@/components/shared/empty-state";
import { requireActor } from "@/lib/auth/session";
import { securityService } from "@/server/services/security.service";
import { ShieldCheck } from "lucide-react";

export const metadata: Metadata = { title: "Security" };

const EVENT_LABELS: Record<string, string> = {
  LOGIN_SUCCEEDED: "Signed in",
  LOGIN_FAILED: "Failed sign-in attempt",
  LOGOUT: "Signed out",
  ACCOUNT_LOCKED: "Account temporarily locked",
  PASSWORD_CHANGED: "Password changed",
  PASSWORD_RESET_REQUESTED: "Password reset requested",
  PASSWORD_RESET_COMPLETED: "Password reset completed",
  EMAIL_VERIFIED: "Email verified",
  SESSION_REVOKED: "A session was signed out",
  ALL_SESSIONS_REVOKED: "All sessions were signed out",
};

export default async function PatientSecurityPage() {
  const actor = await requireActor();
  const events = await securityService.listRecentEvents(actor.userId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Security</h1>
        <p className="text-muted-foreground">
          Manage your password and review recent account activity.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Change password</CardTitle>
          <CardDescription>
            Changing your password signs out all your other active sessions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChangePasswordForm />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent activity</CardTitle>
          <CardDescription>The last 10 security events on your account.</CardDescription>
        </CardHeader>
        <CardContent>
          {events.length === 0 ? (
            <EmptyState icon={ShieldCheck} title="No activity yet" />
          ) : (
            <ul className="divide-y divide-border">
              {events.map((event) => (
                <li key={event.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-medium">{EVENT_LABELS[event.type] ?? event.type}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(event.createdAt).toLocaleString()}
                      {event.ip ? ` · ${event.ip}` : ""}
                    </p>
                  </div>
                  {event.type.includes("FAILED") || event.type === "ACCOUNT_LOCKED" ? (
                    <Badge variant="warning">Review</Badge>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
