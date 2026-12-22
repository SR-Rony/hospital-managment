import { describe, it, expect } from "vitest";
import { classify, classifyField } from "@/lib/governance/data-classification";

describe("classify()", () => {
  it("classifies public-site resources as PUBLIC", () => {
    expect(classify("department")).toBe("PUBLIC");
    expect(classify("facility")).toBe("PUBLIC");
  });

  it("classifies internal/operational resources as INTERNAL", () => {
    expect(classify("role")).toBe("INTERNAL");
    expect(classify("governance")).toBe("INTERNAL");
  });

  it("classifies personal resources as CONFIDENTIAL", () => {
    expect(classify("patient")).toBe("CONFIDENTIAL");
    expect(classify("user")).toBe("CONFIDENTIAL");
  });

  it("defaults an unregistered resource type to the most conservative classification", () => {
    expect(classify("some_future_clinical_resource")).toBe("HIGHLY_SENSITIVE_HEALTHCARE");
  });
});

describe("classifyField()", () => {
  it("returns a field-specific classification when one is registered", () => {
    expect(classifyField("patient", "dateOfBirth")).toBe("CONFIDENTIAL");
  });

  it("falls back to the resource-level classification for an unregistered field", () => {
    expect(classifyField("patient", "someUnregisteredField")).toBe(classify("patient"));
  });
});
