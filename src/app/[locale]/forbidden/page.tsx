import type { Metadata } from "next";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { getCurrentActor } from "@/lib/auth/session";
import { resolvePortalPathForRoles } from "@/config/portal-nav";

export const metadata: Metadata = { title: "Access denied" };

export default async function ForbiddenPage() {
  const actor = await getCurrentActor();
  const homePortal = actor ? resolvePortalPathForRoles(actor.roles) : "/login";

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <ShieldAlert className="size-7" />
      </span>
      <div className="space-y-1">
        <h1 className="font-display text-xl font-semibold">
          You don&apos;t have access to this page
        </h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          Your account doesn&apos;t have the role required to view this portal. If you believe this
          is a mistake, contact your administrator.
        </p>
      </div>
      <Button asChild>
        <Link href={homePortal}>Go to your portal</Link>
      </Button>
    </div>
  );
}
