import { describe, it, expect } from "vitest";
import { can, assertCan, AuthorizationError } from "@/lib/permissions/can";
import type { ActorContext, AnonymousContext } from "@/types/actor-context";

function makeActor(overrides: Partial<ActorContext> = {}): ActorContext {
  return {
    userId: "user_1",
    email: "doctor@example.com",
    fullName: "Dr. Test",
    status: "ACTIVE",
    organizationId: "org_1",
    facilityId: "facility_1",
    departmentId: "dept_1",
    roles: ["DOCTOR"],
    permissions: ["patient.view"],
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

const anonymous: AnonymousContext = { correlationId: "corr_anon" };

describe("can()", () => {
  it("denies an unauthenticated (anonymous) context", () => {
    const result = can(anonymous, { permission: "patient.view" });
    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("UNAUTHENTICATED");
  });

  it("denies an actor whose account is not ACTIVE", () => {
    const actor = makeActor({ status: "SUSPENDED" });
    const result = can(actor, { permission: "patient.view" });
    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("ACCOUNT_NOT_ACTIVE");
  });

  it("denies an actor missing the required permission", () => {
    const actor = makeActor({ permissions: [] });
    const result = can(actor, { permission: "patient.view" });
    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("MISSING_PERMISSION");
  });

  it("allows an active actor with the required permission and no scope constraints", () => {
    const actor = makeActor();
    const result = can(actor, { permission: "patient.view" });
    expect(result.allowed).toBe(true);
  });

  it("denies access when the actor's facility does not match the resource's facility", () => {
    const actor = makeActor({ facilityId: "facility_1", roles: ["ADMIN"] });
    const result = can(actor, { permission: "patient.view", facilityId: "facility_2" });
    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("OUT_OF_FACILITY_SCOPE");
  });

  it("allows SUPER_ADMIN across facilities (organization scope)", () => {
    const actor = makeActor({ facilityId: "facility_1", roles: ["SUPER_ADMIN"] });
    const result = can(actor, { permission: "patient.view", facilityId: "facility_2" });
    expect(result.allowed).toBe(true);
  });

  it("denies a doctor viewing a patient that is not assigned to them", () => {
    const actor = makeActor({ roles: ["DOCTOR"] });
    const result = can(actor, {
      permission: "patient.view",
      patient: { patientId: "patient_1", isAssignedToActor: false },
    });
    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("PATIENT_NOT_ASSIGNED");
  });

  it("allows a doctor viewing an assigned patient", () => {
    const actor = makeActor({ roles: ["DOCTOR"] });
    const result = can(actor, {
      permission: "patient.view",
      patient: { patientId: "patient_1", isAssignedToActor: true },
    });
    expect(result.allowed).toBe(true);
  });

  it("allows a patient to view their own record (SELF scope)", () => {
    const actor = makeActor({
      roles: ["PATIENT"],
      patientId: "patient_self",
      permissions: ["patient.view"],
    });
    const result = can(actor, {
      permission: "patient.view",
      patient: { patientId: "patient_self" },
    });
    expect(result.allowed).toBe(true);
  });

  it("denies a patient viewing another patient's record", () => {
    const actor = makeActor({
      roles: ["PATIENT"],
      patientId: "patient_self",
      permissions: ["patient.view"],
    });
    const result = can(actor, {
      permission: "patient.view",
      patient: { patientId: "someone_else" },
    });
    expect(result.allowed).toBe(false);
  });
});

describe("assertCan()", () => {
  it("throws AuthorizationError when denied", () => {
    expect(() => assertCan(anonymous, { permission: "patient.view" })).toThrow(AuthorizationError);
  });

  it("does not throw when allowed", () => {
    const actor = makeActor();
    expect(() => assertCan(actor, { permission: "patient.view" })).not.toThrow();
  });
});
