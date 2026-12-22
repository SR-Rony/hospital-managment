import { consentRepository } from "@/server/repositories/consent.repository";
import { securityEventRepository } from "@/server/repositories/security-event.repository";
import { AuthorizationDeniedError } from "@/lib/errors";
import {
  isConsented,
  requiresExplicitConsent,
  type ConsentRecord,
} from "@/lib/governance/consent-policy";
import type { ConsentPurpose, ConsentStatus } from "@/lib/governance/consent-types";
import type { ActorContext } from "@/types/actor-context";

export interface ConsentDTO {
  purpose: ConsentPurpose;
  status: ConsentStatus;
  requiresExplicitConsent: boolean;
  updatedAt: string;
}

const ALL_PURPOSES: ConsentPurpose[] = [
  "TREATMENT",
  "DATA_SHARING_INSURER",
  "RESEARCH",
  "MARKETING_COMMUNICATIONS",
];

/**
 * Consent is self-service: a patient manages only their own consent
 * (SELF scope), enforced here directly rather than via the general-purpose
 * `can()` — there's no meaningful "permission" for "manage your own
 * consent" the way there is for admin operations; the check is simply
 * "is this actor the patient in question."
 */
export const consentService = {
  async listForPatient(actor: ActorContext, patientId: string): Promise<ConsentDTO[]> {
    assertSelf(actor, patientId);

    const records = await consentRepository.listForPatient(patientId);
    const asConsentRecords: ConsentRecord[] = records.map((r) => ({
      purpose: r.purpose as ConsentPurpose,
      status: r.status as ConsentStatus,
    }));

    return ALL_PURPOSES.map((purpose) => {
      const existing = records.find((r) => r.purpose === purpose);
      const status: ConsentStatus = existing
        ? (existing.status as ConsentStatus)
        : isConsented(purpose, asConsentRecords)
          ? "GRANTED"
          : "REVOKED";
      return {
        purpose,
        status,
        requiresExplicitConsent: requiresExplicitConsent(purpose),
        updatedAt: existing?.updatedAt.toISOString() ?? new Date(0).toISOString(),
      };
    });
  },

  async setConsent(
    actor: ActorContext,
    patientId: string,
    purpose: ConsentPurpose,
    status: ConsentStatus,
  ): Promise<void> {
    assertSelf(actor, patientId);

    await consentRepository.setStatus({
      patientId,
      purpose,
      status,
      changedBy: actor.userId,
    });

    await securityEventRepository.record({
      userId: actor.userId,
      type: "CONSENT_CHANGED",
      metadata: { purpose, status, patientId },
    });
  },
};

function assertSelf(actor: ActorContext, patientId: string): void {
  if (actor.patientId !== patientId) {
    throw new AuthorizationDeniedError("You can only manage your own consent.");
  }
}
