"use client";

import * as React from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toaster";
import { updateConsentAction } from "@/server/actions/governance.actions";
import type { ConsentDTO } from "@/server/services/consent.service";

const PURPOSE_LABELS: Record<string, { title: string; description: string }> = {
  TREATMENT: {
    title: "Treatment",
    description: "Your care team uses your information to provide treatment. Always active.",
  },
  DATA_SHARING_INSURER: {
    title: "Share records with your insurer",
    description: "Allows sharing relevant records with your insurance provider for claims.",
  },
  RESEARCH: {
    title: "Research use",
    description: "Allows de-identified use of your data in approved research studies.",
  },
  MARKETING_COMMUNICATIONS: {
    title: "Marketing communications",
    description: "Allows us to send you health tips, offers, and newsletters.",
  },
};

export function ConsentToggle({ patientId, consent }: { patientId: string; consent: ConsentDTO }) {
  const [isPending, startTransition] = React.useTransition();
  const [checked, setChecked] = React.useState(consent.status === "GRANTED");
  const label = PURPOSE_LABELS[consent.purpose] ?? { title: consent.purpose, description: "" };
  const locked = consent.purpose === "TREATMENT";

  function onToggle(next: boolean) {
    setChecked(next);
    startTransition(async () => {
      const result = await updateConsentAction({
        patientId,
        purpose: consent.purpose,
        status: next ? "GRANTED" : "REVOKED",
      });
      if (!result.success) {
        setChecked(!next);
        toast.error(result.error);
        return;
      }
      toast.success(`${label.title} ${next ? "enabled" : "disabled"}`);
    });
  }

  return (
    <div className="flex items-start justify-between gap-4 py-4">
      <div className="space-y-1">
        <Label htmlFor={`consent-${consent.purpose}`} className="font-medium">
          {label.title}
        </Label>
        <p className="text-sm text-muted-foreground">{label.description}</p>
      </div>
      <Switch
        id={`consent-${consent.purpose}`}
        checked={checked}
        disabled={locked || isPending}
        onCheckedChange={onToggle}
      />
    </div>
  );
}
