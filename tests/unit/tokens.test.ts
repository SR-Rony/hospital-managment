import { describe, it, expect } from "vitest";
import { generateSecureToken, hashToken } from "@/lib/auth/tokens";

describe("generateSecureToken()", () => {
  it("produces a URL-safe, sufficiently long token", () => {
    const token = generateSecureToken();
    expect(token.length).toBeGreaterThanOrEqual(32);
    expect(token).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it("produces different tokens on each call", () => {
    const a = generateSecureToken();
    const b = generateSecureToken();
    expect(a).not.toBe(b);
  });
});

describe("hashToken()", () => {
  it("is deterministic for the same input", () => {
    const token = generateSecureToken();
    expect(hashToken(token)).toBe(hashToken(token));
  });

  it("produces different hashes for different tokens", () => {
    const a = generateSecureToken();
    const b = generateSecureToken();
    expect(hashToken(a)).not.toBe(hashToken(b));
  });

  it("never returns the raw token as its own hash", () => {
    const token = generateSecureToken();
    expect(hashToken(token)).not.toBe(token);
  });

  it("produces a 64-character hex string (SHA-256)", () => {
    const hash = hashToken("anything");
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
  });
});
