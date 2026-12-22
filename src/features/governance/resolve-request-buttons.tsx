"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toaster";
import { useRouter } from "@/i18n/navigation";
import { resolvePrivacyRequestAction } from "@/server/actions/governance.actions";
import { Check, X, Loader2 } from "lucide-react";

export function ResolveRequestButtons({ requestId }: { requestId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();

  function resolve(outcome: "APPROVED" | "DENIED" | "COMPLETED") {
    startTransition(async () => {
      const result = await resolvePrivacyRequestAction({ requestId, outcome });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(`Request ${outcome.toLowerCase()}`);
      router.refresh();
    });
  }

  return (
    <div className="flex gap-2">
      <Button size="sm" variant="outline" onClick={() => resolve("COMPLETED")} disabled={isPending}>
        {isPending ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
        Complete
      </Button>
      <Button size="sm" variant="ghost" onClick={() => resolve("DENIED")} disabled={isPending}>
        <X className="size-4" />
        Deny
      </Button>
    </div>
  );
}
