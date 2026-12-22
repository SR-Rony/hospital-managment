import { describe, it, expect } from "vitest";
import { isAuthenticated } from "@/types/actor-context";
import type { ActorContext, AnonymousContext } from "@/types/actor-context";

describe("isAuthenticated()", () => {
  it("returns true for an ActorContext (has userId)", () => {
    const context: ActorContext = {
      userId: "user_1",
      email: "a@example.com",
      fullName: "Test User",
      status: "ACTIVE",
      organizationId: "org_1",
      facilityId: null,
      departmentId: null,
      roles: [],
      permissions: [],
      patientId: null,
      correlationId: "corr_1",
      session: {
        id: "s1",
        issuedAt: new Date().toISOString(),
        expiresAt: new Date().toISOString(),
        mfaVerified: false,
      },
    };
    expect(isAuthenticated(context)).toBe(true);
  });

  it("returns false for an AnonymousContext (no userId)", () => {
    const context: AnonymousContext = { correlationId: "corr_2" };
    expect(isAuthenticated(context)).toBe(false);
  });
});
