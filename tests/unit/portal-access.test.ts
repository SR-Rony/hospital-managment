import { describe, it, expect } from "vitest";
import {
  isRoleAllowedForPortal,
  resolvePortalPathForRoles,
  PORTAL_ALLOWED_ROLES,
  PORTAL_CONFIG,
  type PortalKey,
} from "@/config/portal-nav";

const ALL_PORTALS = Object.keys(PORTAL_CONFIG) as PortalKey[];

describe("isRoleAllowedForPortal()", () => {
  it("allows a doctor into the doctor portal", () => {
    expect(isRoleAllowedForPortal("doctor", ["DOCTOR"])).toBe(true);
  });

  it("denies a doctor from the admin portal", () => {
    expect(isRoleAllowedForPortal("admin", ["DOCTOR"])).toBe(false);
  });

  it("denies a patient from any staff portal", () => {
    for (const portal of ALL_PORTALS) {
      if (portal === "patient") continue;
      expect(isRoleAllowedForPortal(portal, ["PATIENT"])).toBe(false);
    }
  });

  it("allows SUPER_ADMIN into every portal (org-wide oversight)", () => {
    for (const portal of ALL_PORTALS) {
      expect(isRoleAllowedForPortal(portal, ["SUPER_ADMIN"])).toBe(true);
    }
  });

  it("denies ADMIN from clinical portals (least privilege)", () => {
    expect(isRoleAllowedForPortal("doctor", ["ADMIN"])).toBe(false);
    expect(isRoleAllowedForPortal("nurse", ["ADMIN"])).toBe(false);
    expect(isRoleAllowedForPortal("patient", ["ADMIN"])).toBe(false);
  });

  it("denies access for a user with no roles", () => {
    for (const portal of ALL_PORTALS) {
      expect(isRoleAllowedForPortal(portal, [])).toBe(false);
    }
  });

  it("allows access if ANY of the actor's roles match (multi-role actor)", () => {
    expect(isRoleAllowedForPortal("pharmacy", ["PATIENT", "PHARMACIST"])).toBe(true);
  });
});

describe("PORTAL_ALLOWED_ROLES completeness", () => {
  it("has an entry for every portal in PORTAL_CONFIG", () => {
    for (const portal of ALL_PORTALS) {
      expect(PORTAL_ALLOWED_ROLES[portal]).toBeDefined();
      expect(PORTAL_ALLOWED_ROLES[portal].length).toBeGreaterThan(0);
    }
  });
});

describe("resolvePortalPathForRoles()", () => {
  it("routes a patient to the patient portal", () => {
    expect(resolvePortalPathForRoles(["PATIENT"])).toBe("/patient");
  });

  it("routes a doctor to the doctor portal", () => {
    expect(resolvePortalPathForRoles(["DOCTOR"])).toBe("/doctor");
  });

  it("routes SUPER_ADMIN to the admin portal even with other roles present", () => {
    expect(resolvePortalPathForRoles(["DOCTOR", "SUPER_ADMIN"])).toBe("/dashboard");
  });

  it("falls back to /patient for an actor with no recognized role", () => {
    expect(resolvePortalPathForRoles([])).toBe("/patient");
  });
});
