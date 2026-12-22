import { describe, it, expect } from "vitest";
import { resolvePatientScope } from "@/lib/permissions/patient-scope";
import type { ActorContext } from "@/types/actor-context";

function makeActor(overrides: Partial<ActorContext> = {}): ActorContext {
  return {
    userId: "user_1",
    email: "nurse@example.com",
    fullName: "Nurse Test",
    status: "ACTIVE",
    organizationId: "org_1",
    facilityId: "facility_1",
    departmentId: "dept_1",
    roles: ["NURSE"],
    permissions: [],
    patientId: null,
    correlationId: "corr_1",
    session: {
      id: "session_1",
      issuedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 3600_000).toISOString(),
      mfaVerified: false,
    },
    ...overrides,
  };
}

describe("resolvePatientScope()", () => {
  it("grants SELF scope when the actor is the patient", () => {
    const actor = makeActor({ patientId: "p1" });
    const result = resolvePatientScope(actor, { patientId: "p1" });
    expect(result).toEqual({ allowed: true, scope: "SELF" });
  });

  it("grants ORGANIZATION scope to SUPER_ADMIN regardless of assignment", () => {
    const actor = makeActor({ roles: ["SUPER_ADMIN"] });
    const result = resolvePatientScope(actor, { patientId: "p1" });
    expect(result).toEqual({ allowed: true, scope: "ORGANIZATION" });
  });

  it("grants ASSIGNED_PATIENTS scope for a clinical role with an active assignment", () => {
    const actor = makeActor({ roles: ["DOCTOR"] });
    const result = resolvePatientScope(actor, { patientId: "p1", isAssignedToActor: true });
    expect(result).toEqual({ allowed: true, scope: "ASSIGNED_PATIENTS" });
  });

  it("falls back to DEPARTMENT scope for a clinical role sharing the patient's department", () => {
    const actor = makeActor({ roles: ["NURSE"], departmentId: "dept_1" });
    const result = resolvePatientScope(actor, {
      patientId: "p1",
      isAssignedToActor: false,
      patientDepartmentId: "dept_1",
    });
    expect(result).toEqual({ allowed: true, scope: "DEPARTMENT" });
  });

  it("denies a clinical role with no assignment and no matching department", () => {
    const actor = makeActor({ roles: ["DOCTOR"], departmentId: "dept_1" });
    const result = resolvePatientScope(actor, {
      patientId: "p1",
      isAssignedToActor: false,
      patientDepartmentId: "dept_2",
    });
    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("PATIENT_NOT_ASSIGNED");
  });

  it("grants FACILITY scope for administrative roles within the same facility", () => {
    const actor = makeActor({ roles: ["RECEPTIONIST"], facilityId: "facility_1" });
    const result = resolvePatientScope(actor, { patientId: "p1", patientFacilityId: "facility_1" });
    expect(result).toEqual({ allowed: true, scope: "FACILITY" });
  });

  it("denies administrative roles for patients outside their facility", () => {
    const actor = makeActor({ roles: ["ACCOUNTANT"], facilityId: "facility_1" });
    const result = resolvePatientScope(actor, { patientId: "p1", patientFacilityId: "facility_2" });
    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("PATIENT_OUTSIDE_FACILITY");
  });

  it("denies a role with no applicable scope mapping", () => {
    const actor = makeActor({ roles: ["HR"] });
    const result = resolvePatientScope(actor, { patientId: "p1" });
    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("NO_APPLICABLE_SCOPE");
  });
});
