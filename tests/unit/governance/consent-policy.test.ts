import { describe, it, expect } from "vitest";
import { isConsented, requiresExplicitConsent } from "@/lib/governance/consent-policy";

describe("requiresExplicitConsent()", () => {
  it("does not require explicit consent for TREATMENT", () => {
    expect(requiresExplicitConsent("TREATMENT")).toBe(false);
  });

  it("requires explicit consent for insurer sharing, research, and marketing", () => {
    expect(requiresExplicitConsent("DATA_SHARING_INSURER")).toBe(true);
    expect(requiresExplicitConsent("RESEARCH")).toBe(true);
    expect(requiresExplicitConsent("MARKETING_COMMUNICATIONS")).toBe(true);
  });
});

describe("isConsented()", () => {
  it("treats TREATMENT as always consented, with no records", () => {
    expect(isConsented("TREATMENT", [])).toBe(true);
  });

  it("defaults an explicit-consent purpose to NOT consented when no record exists", () => {
    expect(isConsented("RESEARCH", [])).toBe(false);
  });

  it("respects an explicit GRANTED record", () => {
    expect(isConsented("RESEARCH", [{ purpose: "RESEARCH", status: "GRANTED" }])).toBe(true);
  });

  it("respects an explicit REVOKED record", () => {
    expect(isConsented("RESEARCH", [{ purpose: "RESEARCH", status: "REVOKED" }])).toBe(false);
  });

  it("does not let one purpose's consent leak into another", () => {
    const records = [{ purpose: "RESEARCH" as const, status: "GRANTED" as const }];
    expect(isConsented("MARKETING_COMMUNICATIONS", records)).toBe(false);
  });
});
