"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/toaster";
import { useRouter } from "@/i18n/navigation";
import { createPrivacyRequestAction } from "@/server/actions/governance.actions";
import { Download, Trash2, Loader2 } from "lucide-react";

export function PrivacyRequestActions({ patientId }: { patientId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();

  function requestExport() {
    startTransition(async () => {
      const result = await createPrivacyRequestAction({ patientId, type: "DATA_EXPORT" });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Export request submitted and approved.");
      router.refresh();
    });
  }

  function requestDeletion() {
    startTransition(async () => {
      const result = await createPrivacyRequestAction({ patientId, type: "ACCOUNT_DELETION" });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Account deletion request submitted for review.");
      router.refresh();
    });
  }

  return (
    <div className="flex flex-wrap gap-3">
      <Button variant="outline" onClick={requestExport} disabled={isPending}>
        {isPending ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
        Request data export
      </Button>

      <Dialog>
        <DialogTrigger asChild>
          <Button variant="destructive" disabled={isPending}>
            <Trash2 className="size-4" />
            Request account deletion
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request account deletion</DialogTitle>
            <DialogDescription>
              This submits a request to permanently anonymize your account. It&apos;s reviewed by an
              administrator before being finalized — it doesn&apos;t happen immediately, and your
              request is subject to any applicable legal hold.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button variant="destructive" onClick={requestDeletion}>
                Confirm request
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
