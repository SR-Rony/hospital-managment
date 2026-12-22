import type { RiskLevel } from "./types";
import { computeRisk, deriveControls } from "./risk-engine";
import type { DataClassification } from "./types";

export type ExportScope = "SELF" | "SINGLE_OTHER" | "DEPARTMENT" | "FACILITY" | "BULK";

export interface ExportEvaluation {
  riskLevel: RiskLevel;
  requiresApproval: boolean;
  requiresReason: boolean;
}

/**
 * Per the approved Phase 0 export governance matrix (Section 33): a
 * patient exporting their own data is LOW risk; exporting someone else's
 * single record is MEDIUM/HIGH; anything bulk is CRITICAL and requires
 * approval. Volume is used as the same escalation signal the risk engine
 * already uses for bulk operations, so this stays consistent with
 * computeRisk() rather than duplicating its thresholds.
 */
export function evaluateExport(
  scope: ExportScope,
  classification: DataClassification,
): ExportEvaluation {
  const volume = scope === "BULK" ? 9999 : scope === "FACILITY" || scope === "DEPARTMENT" ? 50 : 1;
  const action = scope === "SELF" ? "view" : "export"; // self-export of one's own record is treated as the lower-risk "view" action per the matrix

  const riskLevel = computeRisk({ classification, action, volume });
  const controls = deriveControls(riskLevel);

  return {
    riskLevel,
    requiresApproval: controls.requiresApproval,
    requiresReason: controls.requiresReason,
  };
}
