import { describe, it, expect } from "vitest";
import en from "@/i18n/messages/en.json";
import bn from "@/i18n/messages/bn.json";
import { routing } from "@/i18n/routing";

function flattenKeys(obj: Record<string, unknown>, prefix = ""): string[] {
  return Object.entries(obj).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object" && !Array.isArray(value)) {
      return flattenKeys(value as Record<string, unknown>, path);
    }
    return [path];
  });
}

describe("i18n message catalogs", () => {
  it("declares en and bn as the supported locales", () => {
    expect(routing.locales).toEqual(["en", "bn"]);
    expect(routing.defaultLocale).toBe("en");
  });

  it("has an identical key structure between en.json and bn.json", () => {
    const enKeys = flattenKeys(en).sort();
    const bnKeys = flattenKeys(bn).sort();
    expect(bnKeys).toEqual(enKeys);
  });

  it("has no empty string values in either catalog", () => {
    for (const [locale, messages] of [
      ["en", en],
      ["bn", bn],
    ] as const) {
      const keys = flattenKeys(messages);
      for (const key of keys) {
        const value = key.split(".").reduce<unknown>((acc, part) => {
          if (acc && typeof acc === "object") {
            return (acc as Record<string, unknown>)[part];
          }
          return undefined;
        }, messages);
        expect(value, `${locale}:${key} should not be empty`).not.toBe("");
      }
    }
  });
});
