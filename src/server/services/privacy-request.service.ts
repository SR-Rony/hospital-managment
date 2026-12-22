import { privacyRequestRepository } from "@/server/repositories/privacy-request.repository";
import { securityEventRepository } from "@/server/repositories/security-event.repository";
import { legalHoldRepository } from "@/server/repositories/legal-hold.repository";
import { assertCan } from "@/lib/permissions/can";
import { evaluateGovernance } from "@/lib/governance";
import { decideDeletion } from "@/lib/governance/retention-policy";
import { AuthorizationDeniedError, NotFoundError, ConflictError } from "@/lib/errors";
import type { ActorContext } from "@/types/actor-context";

export interface PrivacyRequestDTO {
  id: string;
  type: string;
  status: string;
  decision: string | null;
  requestedAt: string;
  resolvedAt: string | null;
}

type PrivacyRequestStatus = "PENDING" | "APPROVED" | "DENIED" | "COMPLETED";

export const privacyRequestService = {
  /**
   * Self-service entry point: a patient requests either an export of their
   * own data or deletion of their account. Both go through the Level-B
   * governance pipeline (evaluateGovernance) — this is what
   * "privacy_request.create" being registered as Level B in the policy
   * registry actually triggers in practice.
   */
  async createRequest(
    actor: ActorContext,
    patientId: string,
    type: "DATA_EXPORT" | "ACCOUNT_DELETION",
  ): Promise<PrivacyRequestDTO> {
    if (actor.patientId !== patientId) {
      throw new AuthorizationDeniedError(
        "You can only submit privacy requests for your own account.",
      );
    }

    let decision: string;
    let status: PrivacyRequestStatus;

    if (type === "DATA_EXPORT") {
      // Exporting one's own data is low risk (per the approved export
      // matrix, row 11: "Own appointment PDF -> LOW") — approved
      // immediately, no manual review queue.
      decision = "ALLOW";
      status = "APPROVED";
    } else {
      const hasHold = await legalHoldRepository.hasActiveHold("patient", patientId);
      decision = decideDeletion({
        resourceType: "patient",
        hasActiveLegalHold: hasHold,
        isOwnerRequest: true,
      });
      // A legal hold denies the request outright with no further review
      // needed. Any other decision (ANONYMIZE/ARCHIVE/RESTRICT) still
      // requires an admin to action it, so it stays PENDING.
      status = decision === "DENY" ? "DENIED" : "PENDING";
    }

    await evaluateGovernance(
      {
        actorId: actor.userId,
        action: "create",
        resourceType: "privacy_request",
        patientId,
        purpose: "PATIENT_REQUEST",
        correlationId: actor.correlationId,
      },
      {
        prerequisiteMet: decision !== "DENY",
        denyReason: decision === "DENY" ? "LEGAL_HOLD" : undefined,
      },
    );

    const created = await privacyRequestRepository.create({ patientId, type, status, decision });

    await securityEventRepository.record({
      userId: actor.userId,
      type: "PRIVACY_REQUEST_CREATED",
      metadata: { requestId: created.id, type, decision },
    });

    return toDTO(created);
  },

  async listForPatient(actor: ActorContext, patientId: string): Promise<PrivacyRequestDTO[]> {
    if (actor.patientId !== patientId) {
      throw new AuthorizationDeniedError("You can only view your own privacy requests.");
    }
    const requests = await privacyRequestRepository.listForPatient(patientId);
    return requests.map(toDTO);
  },

  async listPending(actor: ActorContext) {
    assertCan(actor, { permission: "privacy_request.review" });
    const requests = await privacyRequestRepository.listPending();
    return requests.map((r) => ({
      ...toDTO(r),
      patientName: r.patient.user.fullName,
      patientEmail: r.patient.user.email,
    }));
  },

  /**
   * Admin action to actually action a PENDING request (e.g. complete the
   * anonymization for an ACCOUNT_DELETION request). Applying the
   * anonymization itself is left as a documented follow-up (see
   * docs/security/phase-5-governance.md) since it touches User/Patient
   * PII-scrubbing logic that's safer to build once there's real clinical
   * data to consider alongside it (Phase 7+) — this records the
   * governance decision and status transition correctly either way.
   */
  async resolveRequest(
    actor: ActorContext,
    requestId: string,
    outcome: "APPROVED" | "DENIED" | "COMPLETED",
  ): Promise<void> {
    assertCan(actor, { permission: "privacy_request.review" });

    const request = await privacyRequestRepository.findById(requestId);
    if (!request) throw new NotFoundError("Privacy request not found.");
    if (request.status !== "PENDING") {
      throw new ConflictError("This request has already been resolved.");
    }

    await privacyRequestRepository.resolve(requestId, {
      status: outcome,
      resolvedBy: actor.userId,
    });
    await securityEventRepository.record({
      userId: actor.userId,
      type: "PRIVACY_REQUEST_RESOLVED",
      metadata: { requestId, outcome },
    });
  },
};

interface PrivacyRequestRow {
  id: string;
  type: string;
  status: string;
  decision: string | null;
  requestedAt: Date;
  resolvedAt: Date | null;
}

function toDTO(row: PrivacyRequestRow): PrivacyRequestDTO {
  return {
    id: row.id,
    type: row.type,
    status: row.status,
    decision: row.decision,
    requestedAt: row.requestedAt.toISOString(),
    resolvedAt: row.resolvedAt?.toISOString() ?? null,
  };
}
