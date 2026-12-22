import { describe, it, expect } from "vitest";
import {
  computeBreakGlassScope,
  computeBreakGlassExpiry,
  isBreakGlassExpired,
  BREAK_GLASS_TTL_MS,
} from "@/lib/governance/break-glass-policy";

describe("computeBreakGlassScope()", () => {
  it("never returns an empty scope", () => {
    expect(computeBreakGlassScope("emergency").length).toBeGreaterThan(0);
  });

  it("never returns anything resembling unrestricted access", () => {
    const scope = computeBreakGlassScope("give me everything");
    expect(scope).not.toContain("*");
    expect(scope).not.toContain("all");
    expect(scope.every((s) => typeof s === "string" && s.length > 0)).toBe(true);
  });
});

describe("computeBreakGlassExpiry()", () => {
  it("expires exactly BREAK_GLASS_TTL_MS after activation", () => {
    const activatedAt = new Date("2026-01-01T00:00:00Z");
    const expiry = computeBreakGlassExpiry(activatedAt);
    expect(expiry.getTime() - activatedAt.getTime()).toBe(BREAK_GLASS_TTL_MS);
  });
});

describe("isBreakGlassExpired()", () => {
  it("treats a future expiry as not expired", () => {
    const now = new Date("2026-01-01T00:00:00Z");
    const expiresAt = new Date(now.getTime() + 60_000);
    expect(isBreakGlassExpired(expiresAt, now)).toBe(false);
  });

  it("treats a past expiry as expired", () => {
    const now = new Date("2026-01-01T00:00:00Z");
    const expiresAt = new Date(now.getTime() - 60_000);
    expect(isBreakGlassExpired(expiresAt, now)).toBe(true);
  });

  it("treats an expiry exactly at 'now' as expired (inclusive boundary)", () => {
    const now = new Date("2026-01-01T00:00:00Z");
    expect(isBreakGlassExpired(now, now)).toBe(true);
  });
});
