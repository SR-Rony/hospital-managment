import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ResetPasswordForm } from "@/features/auth/reset-password-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle } from "lucide-react";
import { Link } from "@/i18n/navigation";

export const metadata: Metadata = { title: "Reset password" };

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Reset your password</CardTitle>
        <CardDescription>Choose a new password for your account.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {token ? (
          <ResetPasswordForm token={token} />
        ) : (
          <div className="space-y-4">
            <Alert variant="destructive">
              <AlertTriangle />
              <AlertTitle>Missing reset link</AlertTitle>
              <AlertDescription>
                This page requires a valid reset link. Request a new one below.
              </AlertDescription>
            </Alert>
            <Link
              href="/forgot-password"
              className="block text-center text-sm font-medium text-primary hover:underline"
            >
              Request a new reset link
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
