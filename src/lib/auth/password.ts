import { hash, verify } from "@node-rs/argon2";

/**
 * Password hashing via Argon2id (OWASP-recommended default). Parameters
 * below follow OWASP's current baseline recommendation for Argon2id
 * (19 MiB memory, 2 iterations, 1 degree of parallelism) — a reasonable
 * balance of resistance to GPU cracking vs. server cost for a web login
 * endpoint. Revisit if server hardware or OWASP guidance changes.
 *
 * Never log, expose, or return the hash to a client. Never compare
 * passwords with `===` — always use `verifyPassword`, which is
 * constant-time by construction (the underlying Argon2 verify implementation
 * does the comparison, not this code).
 */
const ARGON2_OPTIONS = {
  memoryCost: 19456, // 19 MiB
  timeCost: 2,
  parallelism: 1,
};

export async function hashPassword(plainPassword: string): Promise<string> {
  return hash(plainPassword, ARGON2_OPTIONS);
}

export async function verifyPassword(hashValue: string, plainPassword: string): Promise<boolean> {
  try {
    return await verify(hashValue, plainPassword);
  } catch {
    // Malformed hash or verification error — treat as a failed match, never throw
    // into a code path that might short-circuit into "allowed".
    return false;
  }
}

/**
 * Minimum password policy enforced server-side (also mirrored client-side
 * in the Zod schema for immediate feedback — but this is the version that
 * actually gates account creation/password change).
 */
export function isPasswordStrongEnough(password: string): boolean {
  return password.length >= 10;
}
