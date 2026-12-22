import { breakGlassRepository } from "@/server/repositories/break-glass.repository";
import { securityEventRepository } from "@/server/repositories/security-event.repository";
import { assertCan } from "@/lib/permissions/can";
import { evaluateGovernance } from "@/lib/governance";
import {
  computeBreakGlassScope,
  computeBreakGlassExpiry,
} from "@/lib/governance/break-glass-policy";
import { ValidationError, NotFoundError } from "@/lib/errors";
import type { ActorContext } from "@/types/actor-context";

const MIN_REASON_LENGTH = 15;

export interface BreakGlassGrantDTO {
  id: string;
  patientId: string;
  scopeGranted: string[];
  expiresAt: string;
}

export const breakGlassService = {
  /**
   * Activates a scoped, time-boxed emergency access grant. Never
   * `if (emergency) allowEverything()`: scope is computed from the
   * reason (see break-glass-policy.ts), the grant expires automatically,
   * and every activation is both a SecurityEvent and a Level-B
   * GovernanceDecisionLog entry.
   */
  async activate(
    actor: ActorContext,
    patientId: string,
    reason: string,
  ): Promise<BreakGlassGrantDTO> {
    assertCan(actor, { permission: "patient.break_glass" });

    if (reason.trim().length < MIN_REASON_LENGTH) {
      throw new ValidationError(
        `A break-glass reason must be at least ${MIN_REASON_LENGTH} characters — this is reviewed after the fact and needs to be meaningful.`,
      );
    }

    const scopeGranted = computeBreakGlassScope(reason);
    const expiresAt = computeBreakGlassExpiry();

    const event = await breakGlassRepository.create({
      actorId: actor.userId,
      patientId,
      reason,
      scopeGranted,
      expiresAt,
    });

    await securityEventRepository.record({
      userId: actor.userId,
      type: "BREAK_GLASS_ACTIVATED",
      metadata: { breakGlassEventId: event.id, patientId, scopeGranted },
    });

    await evaluateGovernance(
      {
        actorId: actor.userId,
        action: "break_glass",
        resourceType: "patient",
        resourceId: patientId,
        patientId,
        purpose: "EMERGENCY",
        correlationId: actor.correlationId,
      },
      { isBreakGlass: true, prerequisiteMet: true },
    );

    return { id: event.id, patientId, scopeGranted, expiresAt: expiresAt.toISOString() };
  },

  /** Reviewer action — every break-glass grant is expected to be reviewed after the fact. */
  async review(
    actor: ActorContext,
    breakGlassEventId: string,
    outcome: "JUSTIFIED" | "UNJUSTIFIED" | "NEEDS_FOLLOWUP",
    notes?: string,
  ): Promise<void> {
    assertCan(actor, { permission: "security.audit.view" });

    await breakGlassRepository.recordReview({
      breakGlassEventId,
      reviewedBy: actor.userId,
      outcome,
      notes,
    });

    await securityEventRepository.record({
      userId: actor.userId,
      type: "BREAK_GLASS_REVIEWED",
      metadata: { breakGlassEventId, outcome },
    });
  },

  async revoke(actor: ActorContext, breakGlassEventId: string): Promise<void> {
    assertCan(actor, { permission: "security.audit.view" });

    const event = await breakGlassRepository.findActive(breakGlassEventId);
    if (!event) {
      throw new NotFoundError("Active break-glass grant not found.");
    }

    await breakGlassRepository.revoke(breakGlassEventId);
    await securityEventRepository.record({
      userId: actor.userId,
      type: "BREAK_GLASS_REVOKED",
      metadata: { breakGlassEventId, reason: "manual_revocation" },
    });
  },
};
