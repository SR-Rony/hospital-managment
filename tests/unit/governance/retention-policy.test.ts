import { describe, it, expect } from "vitest";
import { decideDeletion } from "@/lib/governance/retention-policy";

describe("decideDeletion()", () => {
  it("always denies deletion when a legal hold is active, regardless of resource type", () => {
    expect(
      decideDeletion({ resourceType: "patient", hasActiveLegalHold: true, isOwnerRequest: true }),
    ).toBe("DENY");
    expect(
      decideDeletion({ resourceType: "invoice", hasActiveLegalHold: true, isOwnerRequest: false }),
    ).toBe("DENY");
  });

  it("anonymizes a patient account deletion request when no legal hold exists", () => {
    expect(
      decideDeletion({ resourceType: "patient", hasActiveLegalHold: false, isOwnerRequest: true }),
    ).toBe("ANONYMIZE");
  });

  it("defaults to ARCHIVE (never DELETE) for an unregistered resource type", () => {
    const decision = decideDeletion({
      resourceType: "some_future_resource",
      hasActiveLegalHold: false,
      isOwnerRequest: false,
    });
    expect(decision).not.toBe("DELETE");
    expect(decision).toBe("ARCHIVE");
  });

  it("never returns DELETE for any current resource type (least-destructive-option principle)", () => {
    const resourceTypes = ["patient", "user", "invoice", "appointment"];
    for (const resourceType of resourceTypes) {
      const decision = decideDeletion({
        resourceType,
        hasActiveLegalHold: false,
        isOwnerRequest: true,
      });
      expect(decision).not.toBe("DELETE");
    }
  });
});
