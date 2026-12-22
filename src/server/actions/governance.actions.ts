"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireActor } from "@/lib/auth/session";
import { consentService } from "@/server/services/consent.service";
import { privacyRequestService } from "@/server/services/privacy-request.service";
import { breakGlassService } from "@/server/services/break-glass.service";
import { ApplicationError } from "@/lib/errors";
import { logger } from "@/lib/observability/logger";

type ActionResult = { success: true } | { success: false; error: string };

function safeMessage(err: unknown, fallback: string): string {
  if (err instanceof ApplicationError) return err.message;
  logger.error("Unexpected error in governance action", {
    error: err instanceof Error ? err.message : String(err),
  });
  return fallback;
}

const consentSchema = z.object({
  patientId: z.string().min(1),
  purpose: z.enum(["TREATMENT", "DATA_SHARING_INSURER", "RESEARCH", "MARKETING_COMMUNICATIONS"]),
  status: z.enum(["GRANTED", "REVOKED"]),
});

export async function updateConsentAction(input: unknown): Promise<ActionResult> {
  const parsed = consentSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "Invalid input." };

  try {
    const actor = await requireActor();
    await consentService.setConsent(
      actor,
      parsed.data.patientId,
      parsed.data.purpose,
      parsed.data.status,
    );
    revalidatePath("/patient/consent");
    return { success: true };
  } catch (err) {
    return { success: false, error: safeMessage(err, "Unable to update consent.") };
  }
}

const privacyRequestSchema = z.object({
  patientId: z.string().min(1),
  type: z.enum(["DATA_EXPORT", "ACCOUNT_DELETION"]),
});

export async function createPrivacyRequestAction(input: unknown): Promise<ActionResult> {
  const parsed = privacyRequestSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "Invalid input." };

  try {
    const actor = await requireActor();
    await privacyRequestService.createRequest(actor, parsed.data.patientId, parsed.data.type);
    revalidatePath("/patient/privacy");
    return { success: true };
  } catch (err) {
    return { success: false, error: safeMessage(err, "Unable to submit request.") };
  }
}

const resolveRequestSchema = z.object({
  requestId: z.string().min(1),
  outcome: z.enum(["APPROVED", "DENIED", "COMPLETED"]),
});

export async function resolvePrivacyRequestAction(input: unknown): Promise<ActionResult> {
  const parsed = resolveRequestSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "Invalid input." };

  try {
    const actor = await requireActor();
    await privacyRequestService.resolveRequest(actor, parsed.data.requestId, parsed.data.outcome);
    revalidatePath("/dashboard/privacy-requests");
    return { success: true };
  } catch (err) {
    return { success: false, error: safeMessage(err, "Unable to resolve request.") };
  }
}

const breakGlassSchema = z.object({
  patientId: z.string().min(1),
  reason: z.string().min(15, "Reason must be at least 15 characters."),
});

export async function activateBreakGlassAction(input: unknown): Promise<ActionResult> {
  const parsed = breakGlassSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  try {
    const actor = await requireActor();
    await breakGlassService.activate(actor, parsed.data.patientId, parsed.data.reason);
    return { success: true };
  } catch (err) {
    return { success: false, error: safeMessage(err, "Unable to activate emergency access.") };
  }
}
