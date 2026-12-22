import type { GovernanceCheckInput, GovernanceDecision } from "./types";
import { classify } from "./data-classification";
import { computeRisk, deriveControls, controlsToStringList } from "./risk-engine";
import { governanceDecisionLogRepository } from "@/server/repositories/governance-decision-log.repository";

export interface EvaluateOptions {
  /** Number of resources touched — feeds bulk-operation risk escalation. */
  volume?: number;
  /** True when this decision is happening under an active break-glass grant. */
  isBreakGlass?: boolean;
  /** Set false when a hard prerequisite already failed (e.g. missing consent) — forces DENY regardless of risk. */
  prerequisiteMet?: boolean;
  denyReason?: string;
}

/**
 * The Level-B governance pipeline: classification -> risk -> required
 * controls -> audit log write. This is what `requirePortalAccess`/`can()`
 * (Level A) does NOT do — Level B operations call this in addition to,
 * not instead of, the ordinary permission/scope check, per the approved
 * two-level model (Phase 0 revision, Section 3).
 *
 * Every call — allowed or denied — writes a GovernanceDecisionLog entry.
 * That write happening unconditionally (not just on the happy path) is
 * the whole point: a denied Level-B attempt is exactly the kind of thing
 * this log exists to capture.
 */
export async function evaluateGovernance(
  input: GovernanceCheckInput,
  options: EvaluateOptions = {},
): Promise<GovernanceDecision> {
  const classification = classify(input.resourceType);
  const riskLevel = computeRisk({
    classification,
    action: input.action,
    volume: options.volume,
    isBreakGlass: options.isBreakGlass,
  });
  const controls = deriveControls(riskLevel);
  const allowed = options.prerequisiteMet !== false;

  const decision: GovernanceDecision = {
    allowed,
    riskLevel,
    requiredControls: controlsToStringList(controls),
    denyReason: allowed ? undefined : (options.denyReason ?? "PREREQUISITE_NOT_MET"),
    ...controls,
  };

  await governanceDecisionLogRepository.record({
    actorId: input.actorId,
    action: input.action,
    resourceType: input.resourceType,
    resourceId: input.resourceId,
    patientId: input.patientId,
    purpose: input.purpose,
    riskLevel,
    allowed,
    denyReason: decision.denyReason,
    requiredControls: decision.requiredControls,
    correlationId: input.correlationId,
  });

  return decision;
}
