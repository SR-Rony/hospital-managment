import { describe, it, expect } from "vitest";
import { computeRisk, deriveControls, controlsToStringList } from "@/lib/governance/risk-engine";

describe("computeRisk()", () => {
  it("treats a PUBLIC read as LOW risk", () => {
    expect(computeRisk({ classification: "PUBLIC", action: "view" })).toBe("LOW");
  });

  it("treats a CONFIDENTIAL read as LOW risk", () => {
    expect(computeRisk({ classification: "CONFIDENTIAL", action: "view" })).toBe("LOW");
  });

  it("treats a CONFIDENTIAL export as MEDIUM risk", () => {
    expect(computeRisk({ classification: "CONFIDENTIAL", action: "export" })).toBe("MEDIUM");
  });

  it("treats a HIGHLY_SENSITIVE_HEALTHCARE read as MEDIUM risk", () => {
    expect(computeRisk({ classification: "HIGHLY_SENSITIVE_HEALTHCARE", action: "view" })).toBe(
      "MEDIUM",
    );
  });

  it("treats a HIGHLY_SENSITIVE_HEALTHCARE export as HIGH risk", () => {
    expect(computeRisk({ classification: "HIGHLY_SENSITIVE_HEALTHCARE", action: "export" })).toBe(
      "HIGH",
    );
  });

  it("treats merge/delete actions as CRITICAL regardless of classification", () => {
    expect(computeRisk({ classification: "PUBLIC", action: "merge" })).toBe("CRITICAL");
    expect(computeRisk({ classification: "CONFIDENTIAL", action: "delete" })).toBe("CRITICAL");
  });

  it("escalates to CRITICAL for bulk operations regardless of action", () => {
    expect(computeRisk({ classification: "CONFIDENTIAL", action: "view", volume: 500 })).toBe(
      "CRITICAL",
    );
  });

  it("treats any break-glass evaluation as CRITICAL", () => {
    expect(computeRisk({ classification: "PUBLIC", action: "view", isBreakGlass: true })).toBe(
      "CRITICAL",
    );
  });
});

describe("deriveControls()", () => {
  it("requires no controls for LOW risk", () => {
    const controls = deriveControls("LOW");
    expect(controls.requiresMfa).toBe(false);
    expect(controls.requiresAudit).toBe(false);
  });

  it("requires audit but not MFA for MEDIUM risk", () => {
    const controls = deriveControls("MEDIUM");
    expect(controls.requiresAudit).toBe(true);
    expect(controls.requiresMfa).toBe(false);
  });

  it("requires MFA and reason for HIGH risk", () => {
    const controls = deriveControls("HIGH");
    expect(controls.requiresMfa).toBe(true);
    expect(controls.requiresReason).toBe(true);
  });

  it("requires every control for CRITICAL risk", () => {
    const controls = deriveControls("CRITICAL");
    expect(controls.requiresMfa).toBe(true);
    expect(controls.requiresReauthentication).toBe(true);
    expect(controls.requiresApproval).toBe(true);
    expect(controls.requiresReason).toBe(true);
    expect(controls.requiresAudit).toBe(true);
  });
});

describe("controlsToStringList()", () => {
  it("returns an empty list when no controls are required", () => {
    expect(controlsToStringList(deriveControls("LOW"))).toEqual([]);
  });

  it("returns the full list of control names for CRITICAL", () => {
    const list = controlsToStringList(deriveControls("CRITICAL"));
    expect(list).toContain("MFA");
    expect(list).toContain("RE_AUTHENTICATION");
    expect(list).toContain("APPROVAL");
    expect(list).toContain("REASON");
    expect(list).toContain("AUDIT");
  });
});
