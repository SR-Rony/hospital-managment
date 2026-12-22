import type { ActorContext } from "@/types/actor-context";

/**
 * Patient scopes, per the approved Phase 0 patient-scope matrix.
 * GLOBAL is never granted by default — reserved for system/migration
 * tooling. EMERGENCY is only ever set via the (future) break-glass flow,
 * never as a standing scope on a role.
 */
export type PatientScope =
  | "SELF"
  | "ASSIGNED_PATIENTS"
  | "DEPARTMENT"
  | "FACILITY"
  | "ORGANIZATION"
  | "GLOBAL"
  | "EMERGENCY";

export interface PatientScopeQuery {
  patientId: string;
  patientFacilityId?: string;
  patientDepartmentId?: string;
  /**
   * Supplied by the caller (service layer) after checking the actor's
   * active clinical relationship to this patient (appointment, admission,
   * care-team membership). `can()` does not compute this itself — deriving
   * "is this patient assigned to me" requires a data lookup that belongs in
   * the repository/service layer, not the authorization primitive.
   */
  isAssignedToActor?: boolean;
}

export interface PatientScopeResult {
  allowed: boolean;
  scope?: PatientScope;
  reason?: string;
}

/**
 * Resolves whether the given actor's patient scope covers the requested
 * patient. This function is intentionally conservative: unknown/missing
 * context denies rather than assumes broader access.
 */
export function resolvePatientScope(
  actor: ActorContext,
  query: PatientScopeQuery,
): PatientScopeResult {
  // A patient always has SELF scope over their own record.
  if (actor.patientId && actor.patientId === query.patientId) {
    return { allowed: true, scope: "SELF" };
  }

  // SUPER_ADMIN is ORGANIZATION-scoped, not GLOBAL — still bounded to the org.
  if (actor.roles.includes("SUPER_ADMIN")) {
    return { allowed: true, scope: "ORGANIZATION" };
  }

  // Clinical roles: only patients with an active assignment, computed
  // upstream by the service layer and passed in as isAssignedToActor.
  const clinicalRoles: ActorContext["roles"] = ["DOCTOR", "NURSE"];
  if (actor.roles.some((r) => clinicalRoles.includes(r))) {
    if (query.isAssignedToActor === true) {
      return { allowed: true, scope: "ASSIGNED_PATIENTS" };
    }
    if (
      query.patientDepartmentId &&
      actor.departmentId &&
      query.patientDepartmentId === actor.departmentId
    ) {
      return { allowed: true, scope: "DEPARTMENT" };
    }
    return { allowed: false, reason: "PATIENT_NOT_ASSIGNED" };
  }

  // Facility-level administrative/operational roles.
  const facilityScopedRoles: ActorContext["roles"] = [
    "ADMIN",
    "RECEPTIONIST",
    "PHARMACIST",
    "LAB_TECHNICIAN",
    "RADIOLOGY_TECHNICIAN",
    "ACCOUNTANT",
  ];
  if (actor.roles.some((r) => facilityScopedRoles.includes(r))) {
    if (query.patientFacilityId && actor.facilityId === query.patientFacilityId) {
      return { allowed: true, scope: "FACILITY" };
    }
    return { allowed: false, reason: "PATIENT_OUTSIDE_FACILITY" };
  }

  return { allowed: false, reason: "NO_APPLICABLE_SCOPE" };
}
