import { createHash } from "crypto";

/**
 * Generates a cryptographically random, URL-safe opaque token (e.g. for a
 * session cookie value or an emailed verification/reset link). 32 bytes of
 * entropy, base64url-encoded.
 *
 * Uses the Web Crypto API (available in both Node.js and Edge runtimes)
 * rather than Node's `crypto` module for generation, so this half of the
 * module is runtime-portable; hashing below uses Node's `crypto` since it
 * only ever runs in repository/service code (Node runtime).
 */
export function generateSecureToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Buffer.from(bytes).toString("base64url");
}

/**
 * Hashes a token for storage. Sessions and verification tokens are never
 * stored in raw form — only their SHA-256 hash — so a database read alone
 * can never be used to impersonate a session or consume a reset link.
 * (SHA-256 is appropriate here, unlike for passwords: the token already
 * has 256 bits of entropy, so it isn't brute-forceable the way a
 * human-chosen password would be, and a fast hash is fine for this
 * "compare token from cookie against stored hash" lookup pattern.)
 */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
