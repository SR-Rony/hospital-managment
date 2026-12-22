import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { CheckCircle2, AlertTriangle } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { authService } from "@/server/services/auth.service";
import { ApplicationError } from "@/lib/errors";

export const metadata: Metadata = { title: "Verify email" };

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  let outcome: { ok: true } | { ok: false; message: string };

  if (!token) {
    outcome = { ok: false, message: "This verification link is missing its token." };
  } else {
    try {
      await authService.verifyEmail(token);
      outcome = { ok: true };
    } catch (err) {
      outcome = {
        ok: false,
        message: err instanceof ApplicationError ? err.message : "Unable to verify your email.",
      };
    }
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Email verification</CardTitle>
        <CardDescription>Confirming your email address.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {outcome.ok ? (
          <Alert variant="success">
            <CheckCircle2 />
            <AlertTitle>Email verified</AlertTitle>
            <AlertDescription>Your email has been verified. You can now sign in.</AlertDescription>
          </Alert>
        ) : (
          <Alert variant="destructive">
            <AlertTriangle />
            <AlertTitle>Verification failed</AlertTitle>
            <AlertDescription>{outcome.message}</AlertDescription>
          </Alert>
        )}
        <Button asChild className="w-full">
          <Link href="/login">Go to sign in</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
