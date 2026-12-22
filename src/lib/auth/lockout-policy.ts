/**
 * Account lockout policy. Pure functions so the policy itself is unit
 * testable without a database — the service layer reads/writes the actual
 * `failedLoginAttempts`/`lockedUntil` fields via the repository.
 */
export const LOCKOUT_THRESHOLD = 5;
export const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes

export interface LockoutState {
  failedLoginAttempts: number;
  lockedUntil: Date | null;
}

export function isLocked(state: LockoutState, now: Date = new Date()): boolean {
  return state.lockedUntil !== null && state.lockedUntil > now;
}

/** Computed state after a failed login attempt. */
export function afterFailedAttempt(state: LockoutState, now: Date = new Date()): LockoutState {
  const attempts = state.failedLoginAttempts + 1;
  if (attempts >= LOCKOUT_THRESHOLD) {
    return {
      failedLoginAttempts: attempts,
      lockedUntil: new Date(now.getTime() + LOCKOUT_DURATION_MS),
    };
  }
  return { failedLoginAttempts: attempts, lockedUntil: state.lockedUntil };
}

/** Computed state after a successful login — always fully resets. */
export function afterSuccessfulLogin(): LockoutState {
  return { failedLoginAttempts: 0, lockedUntil: null };
}
