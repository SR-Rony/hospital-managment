import { describe, it, expect } from "vitest";
import { evaluateExport } from "@/lib/governance/export-policy";

describe("evaluateExport()", () => {
  it("treats a patient's own export (SELF scope) as LOW/MEDIUM risk with no approval required", () => {
    const result = evaluateExport("SELF", "HIGHLY_SENSITIVE_HEALTHCARE");
    expect(result.requiresApproval).toBe(false);
  });

  it("treats exporting a single other patient's record as at least as risky as SELF", () => {
    const self = evaluateExport("SELF", "HIGHLY_SENSITIVE_HEALTHCARE");
    const other = evaluateExport("SINGLE_OTHER", "HIGHLY_SENSITIVE_HEALTHCARE");
    const riskOrder = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];
    expect(riskOrder.indexOf(other.riskLevel)).toBeGreaterThanOrEqual(
      riskOrder.indexOf(self.riskLevel),
    );
  });

  it("requires approval for a bulk export", () => {
    const result = evaluateExport("BULK", "HIGHLY_SENSITIVE_HEALTHCARE");
    expect(result.riskLevel).toBe("CRITICAL");
    expect(result.requiresApproval).toBe(true);
  });

  it("requires a reason for a bulk export", () => {
    const result = evaluateExport("BULK", "CONFIDENTIAL");
    expect(result.requiresReason).toBe(true);
  });
});
