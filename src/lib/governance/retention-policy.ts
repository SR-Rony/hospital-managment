export type DeletionDecision = "DENY" | "ARCHIVE" | "RESTRICT" | "ANONYMIZE" | "DELETE";

export interface DeletionContext {
  resourceType: string;
  hasActiveLegalHold: boolean;
  /** True when the request comes from the resource's own owner (e.g. the patient themself). */
  isOwnerRequest: boolean;
}

/**
 * Per the approved Phase 0 deletion governance model: never a raw DELETE.
 * A legal hold always wins regardless of policy or who's asking. Beyond
 * that, this picks the least-destructive valid option for the resource
 * type rather than defaulting to hard deletion.
 *
 * v1 only has one real deletable resource with this concern (a patient's
 * own account) — the ANONYMIZE branch below is what backs the "delete my
 * account" self-service flow. Additional resourceType branches are added
 * here as later phases introduce resources with their own retention
 * requirements (clinical records, prescriptions, etc.), rather than each
 * feature inventing its own deletion logic.
 */
export function decideDeletion(ctx: DeletionContext): DeletionDecision {
  if (ctx.hasActiveLegalHold) {
    return "DENY";
  }

  if (ctx.resourceType === "patient") {
    // A patient account is never hard-deleted even at the owner's own
    // request — anonymizing preserves referential integrity for anything
    // that may reference the patient (appointments, billing history in
    // later phases) while still fulfilling the deletion intent (personal
    // identifiers removed).
    return "ANONYMIZE";
  }

  // Conservative default for any resource type without a specific policy
  // yet: archive rather than delete, so nothing is destroyed by an
  // unreviewed code path.
  return "ARCHIVE";
}
