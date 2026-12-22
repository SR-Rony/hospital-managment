import { describe, it, expect } from "vitest";
import {
  isLocked,
  afterFailedAttempt,
  afterSuccessfulLogin,
  LOCKOUT_THRESHOLD,
  LOCKOUT_DURATION_MS,
} from "@/lib/auth/lockout-policy";

describe("lockout policy", () => {
  it("is not locked with zero failed attempts", () => {
    expect(isLocked({ failedLoginAttempts: 0, lockedUntil: null })).toBe(false);
  });

  it("increments attempts on failure without locking below the threshold", () => {
    let state = { failedLoginAttempts: 0, lockedUntil: null as Date | null };
    for (let i = 0; i < LOCKOUT_THRESHOLD - 1; i++) {
      state = afterFailedAttempt(state);
    }
    expect(state.failedLoginAttempts).toBe(LOCKOUT_THRESHOLD - 1);
    expect(state.lockedUntil).toBeNull();
    expect(isLocked(state)).toBe(false);
  });

  it("locks the account once the threshold is reached", () => {
    let state = { failedLoginAttempts: 0, lockedUntil: null as Date | null };
    for (let i = 0; i < LOCKOUT_THRESHOLD; i++) {
      state = afterFailedAttempt(state);
    }
    expect(state.failedLoginAttempts).toBe(LOCKOUT_THRESHOLD);
    expect(state.lockedUntil).not.toBeNull();
    expect(isLocked(state)).toBe(true);
  });

  it("sets lockedUntil roughly LOCKOUT_DURATION_MS in the future", () => {
    const now = new Date("2026-01-01T00:00:00Z");
    let state = { failedLoginAttempts: LOCKOUT_THRESHOLD - 1, lockedUntil: null as Date | null };
    state = afterFailedAttempt(state, now);
    expect(state.lockedUntil?.getTime()).toBe(now.getTime() + LOCKOUT_DURATION_MS);
  });

  it("treats a lockedUntil in the past as unlocked", () => {
    const past = new Date(Date.now() - 60_000);
    expect(isLocked({ failedLoginAttempts: LOCKOUT_THRESHOLD, lockedUntil: past })).toBe(false);
  });

  it("treats a lockedUntil in the future as locked", () => {
    const future = new Date(Date.now() + 60_000);
    expect(isLocked({ failedLoginAttempts: LOCKOUT_THRESHOLD, lockedUntil: future })).toBe(true);
  });

  it("fully resets state after a successful login", () => {
    expect(afterSuccessfulLogin()).toEqual({ failedLoginAttempts: 0, lockedUntil: null });
  });
});
