import type { DataClassification, RiskLevel, RequiredControls } from "./types";

/**
 * Risk computation per the approved Phase 0 risk matrix (Section 10):
 * classification, action type, and volume all feed in; the highest
 * applicable risk level wins. This is a pure function — no I/O — so it's
 * fully unit testable in isolation from the rest of the pipeline.
 */
export interface RiskContext {
  classification: DataClassification;
  action: string;
  /** Number of resources touched by this operation. 1 for a single-record read/write. */
  volume?: number;
  /** True if this evaluation is happening under an active break-glass grant. */
  isBreakGlass?: boolean;
}

const CRITICAL_ACTIONS = new Set(["merge", "delete", "role.permissions.update"]);
const HIGH_ACTIONS = new Set(["export", "correct", "verify"]);
const BULK_VOLUME_THRESHOLD = 20;

export function computeRisk(ctx: RiskContext): RiskLevel {
  if (ctx.isBreakGlass) return "CRITICAL";
  if (CRITICAL_ACTIONS.has(ctx.action)) return "CRITICAL";
  if ((ctx.volume ?? 1) >= BULK_VOLUME_THRESHOLD) return "CRITICAL";

  if (ctx.classification === "HIGHLY_SENSITIVE_HEALTHCARE") {
    if (HIGH_ACTIONS.has(ctx.action)) return "HIGH";
    return "MEDIUM";
  }

  if (ctx.classification === "CONFIDENTIAL") {
    if (HIGH_ACTIONS.has(ctx.action)) return "MEDIUM";
    return "LOW";
  }

  return "LOW";
}

/**
 * Maps a computed risk level to required controls. This is the
 * governance decision's `requiredControls` — the caller (Server Action)
 * is responsible for actually enforcing requiresMfa/requiresReauthentication
 * (Phase 3's session already carries `mfaVerified`, ready for this once a
 * real MFA factor exists), requiresApproval (a future approval-queue
 * feature), and requiresReason (the caller must have collected one).
 */
export function deriveControls(risk: RiskLevel): RequiredControls {
  switch (risk) {
    case "CRITICAL":
      return {
        requiresMfa: true,
        requiresReauthentication: true,
        requiresApproval: true,
        requiresReason: true,
        requiresAudit: true,
        requiresConsent: false,
      };
    case "HIGH":
      return {
        requiresMfa: true,
        requiresReauthentication: false,
        requiresApproval: false,
        requiresReason: true,
        requiresAudit: true,
        requiresConsent: false,
      };
    case "MEDIUM":
      return {
        requiresMfa: false,
        requiresReauthentication: false,
        requiresApproval: false,
        requiresReason: false,
        requiresAudit: true,
        requiresConsent: false,
      };
    case "LOW":
    default:
      return {
        requiresMfa: false,
        requiresReauthentication: false,
        requiresApproval: false,
        requiresReason: false,
        requiresAudit: false,
        requiresConsent: false,
      };
  }
}

export function controlsToStringList(controls: RequiredControls): string[] {
  const list: string[] = [];
  if (controls.requiresMfa) list.push("MFA");
  if (controls.requiresReauthentication) list.push("RE_AUTHENTICATION");
  if (controls.requiresApproval) list.push("APPROVAL");
  if (controls.requiresReason) list.push("REASON");
  if (controls.requiresAudit) list.push("AUDIT");
  if (controls.requiresConsent) list.push("CONSENT");
  return list;
}
