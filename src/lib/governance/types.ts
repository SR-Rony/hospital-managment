/**
 * Governance foundation types.
 *
 * PHASE 1 SCOPE: type/interface definitions only, establishing the shape of
 * the governance decision engine approved in Phase 0. The actual policy
 * registry, risk engine, consent engine, and break-glass logic are
 * implemented in Phase 5. Defining the contracts now lets Phase 1's
 * authorization foundation (`can()`) and later phases compile against a
 * stable shape.
 */

export type DataClassification =
  | "PUBLIC"
  | "INTERNAL"
  | "CONFIDENTIAL"
  | "HIGHLY_SENSITIVE_HEALTHCARE";

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type AccessPurpose =
  | "TREATMENT"
  | "APPOINTMENT"
  | "BILLING"
  | "PHARMACY"
  | "LABORATORY"
  | "ADMINISTRATION"
  | "EMERGENCY"
  | "PATIENT_REQUEST"
  | "AUDIT"
  | "LEGAL"
  | "OTHER";

/** Which governance level a given (resourceType, action) pair requires. */
export type GovernanceLevel = "A" | "B";

export interface GovernanceCheckInput {
  actorId: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  patientId?: string;
  purpose: AccessPurpose;
  correlationId: string;
}

export interface RequiredControls {
  requiresMfa: boolean;
  requiresReauthentication: boolean;
  requiresApproval: boolean;
  requiresReason: boolean;
  requiresAudit: boolean;
  requiresConsent: boolean;
}

export interface GovernanceDecision extends RequiredControls {
  allowed: boolean;
  riskLevel: RiskLevel;
  requiredControls: string[];
  denyReason?: string;
}

/**
 * The policy registry contract: maps a (resourceType, action) pair to a
 * governance level. Implemented in Phase 5 as a reviewed, permission-gated
 * table — never a per-feature decision.
 */
export interface GovernancePolicyRegistry {
  levelFor(resourceType: string, action: string): GovernanceLevel;
  classificationFor(resourceType: string): DataClassification;
}

/**
 * The full governance engine contract, composing classification, purpose,
 * consent, risk, and required-controls evaluation (Phase 5).
 */
export interface GovernanceEngine {
  evaluate(input: GovernanceCheckInput): Promise<GovernanceDecision>;
}
