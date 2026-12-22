import type { ActorContext, RequestContext } from "@/types/actor-context";
import type { PermissionKey } from "@/config/permissions";
import { isAuthenticated } from "@/types/actor-context";
import { resolvePatientScope, type PatientScopeQuery } from "./patient-scope";

export interface AuthorizationCheck {
  /** The permission required for this operation, e.g. "patient.view". */
  permission: PermissionKey;
  /**
   * Optional patient-scope context. When provided, `can()` also verifies
   * the actor's resolved patient scope covers this patient — a permission
   * grant alone is never sufficient for patient-linked resources.
   */
  patient?: PatientScopeQuery;
  /** Optional facility scope check — actor's facility must match, unless GLOBAL-scoped role. */
  facilityId?: string | null;
}

export interface AuthorizationResult {
  allowed: boolean;
  reason?: string;
}

/**
 * The single authorization entry point. This is "Level A — Standard
 * Authorization" from the approved governance model:
 *
 *   Authentication -> Permission -> Patient Scope -> Facility Scope
 *
 * Sensitive (Level B) operations call this first and then continue into
 * the governance pipeline (src/lib/governance) for classification, purpose,
 * consent, risk, and required controls. `can()` never itself decides risk
 * level or required controls — that is the governance layer's job.
 *
 * Default posture: if anything required to make a confident decision is
 * missing, DENY.
 */
export function can(context: RequestContext, check: AuthorizationCheck): AuthorizationResult {
  if (!isAuthenticated(context)) {
    return { allowed: false, reason: "UNAUTHENTICATED" };
  }

  if (context.status !== "ACTIVE") {
    return { allowed: false, reason: "ACCOUNT_NOT_ACTIVE" };
  }

  if (!context.permissions.includes(check.permission)) {
    return { allowed: false, reason: "MISSING_PERMISSION" };
  }

  if (check.facilityId !== undefined && check.facilityId !== null) {
    const hasOrgLevelAccess = context.roles.includes("SUPER_ADMIN");
    if (!hasOrgLevelAccess && context.facilityId !== check.facilityId) {
      return { allowed: false, reason: "OUT_OF_FACILITY_SCOPE" };
    }
  }

  if (check.patient) {
    const scopeResult = resolvePatientScope(context, check.patient);
    if (!scopeResult.allowed) {
      return { allowed: false, reason: scopeResult.reason ?? "OUT_OF_PATIENT_SCOPE" };
    }
  }

  return { allowed: true };
}

/**
 * Throwing variant for use at the top of a service method, where a denial
 * should short-circuit execution rather than be handled inline.
 */
export class AuthorizationError extends Error {
  readonly reason: string;

  constructor(reason: string) {
    super(`Authorization denied: ${reason}`);
    this.name = "AuthorizationError";
    this.reason = reason;
  }
}

export function assertCan(
  context: RequestContext,
  check: AuthorizationCheck,
): asserts context is ActorContext {
  const result = can(context, check);
  if (!result.allowed) {
    throw new AuthorizationError(result.reason ?? "DENIED");
  }
}
