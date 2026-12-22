import { describe, it, expect } from "vitest";
import { PERMISSION_CATALOG, DEFAULT_ROLE_PERMISSIONS } from "@/config/permissions";
import { ROLE_KEYS } from "@/config/roles";

describe("RBAC catalog consistency", () => {
  it("has a DEFAULT_ROLE_PERMISSIONS entry for every declared role", () => {
    for (const role of ROLE_KEYS) {
      expect(DEFAULT_ROLE_PERMISSIONS[role]).toBeDefined();
    }
  });

  it("only references permission keys that exist in PERMISSION_CATALOG", () => {
    const validKeys = new Set(PERMISSION_CATALOG.map((p) => p.key));
    for (const [role, permissions] of Object.entries(DEFAULT_ROLE_PERMISSIONS)) {
      for (const permissionKey of permissions) {
        expect(
          validKeys.has(permissionKey),
          `${role} references unknown permission "${permissionKey}"`,
        ).toBe(true);
      }
    }
  });

  it("has no duplicate permission keys in the catalog", () => {
    const keys = PERMISSION_CATALOG.map((p) => p.key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("grants SUPER_ADMIN every permission in the catalog", () => {
    const allKeys = PERMISSION_CATALOG.map((p) => p.key).sort();
    const superAdminKeys = [...DEFAULT_ROLE_PERMISSIONS.SUPER_ADMIN].sort();
    expect(superAdminKeys).toEqual(allKeys);
  });

  it("does not grant PATIENT any administrative permissions", () => {
    const adminOnlyPrefixes = ["role.", "permission.", "settings.", "security.", "governance."];
    const patientPermissions = DEFAULT_ROLE_PERMISSIONS.PATIENT;
    for (const key of patientPermissions) {
      expect(adminOnlyPrefixes.some((prefix) => key.startsWith(prefix))).toBe(false);
    }
  });
});
