import { describe, it, expect } from "vitest";
import { policyRegistry, listRegistryEntries } from "@/lib/governance/policy-registry";

describe("policyRegistry.levelFor()", () => {
  it("returns A for explicitly registered low-risk actions", () => {
    expect(policyRegistry.levelFor("patient", "view")).toBe("A");
  });

  it("returns B for explicitly registered high-risk actions", () => {
    expect(policyRegistry.levelFor("patient", "export")).toBe("B");
    expect(policyRegistry.levelFor("patient", "merge")).toBe("B");
  });

  it("defaults to B for an unregistered action on a HIGHLY_SENSITIVE_HEALTHCARE resource", () => {
    expect(policyRegistry.levelFor("some_future_clinical_resource", "view")).toBe("B");
  });

  it("defaults to A for an unregistered action on a non-sensitive resource", () => {
    expect(policyRegistry.levelFor("department", "list")).toBe("A");
  });
});

describe("listRegistryEntries()", () => {
  it("returns a non-empty list of registry entries", () => {
    const entries = listRegistryEntries();
    expect(entries.length).toBeGreaterThan(0);
  });

  it("every entry has a valid level", () => {
    for (const entry of listRegistryEntries()) {
      expect(["A", "B"]).toContain(entry.level);
    }
  });
});
