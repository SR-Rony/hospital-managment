import type { ActorContext } from "@/types/actor-context";

/**
 * Authentication foundation interfaces.
 *
 * PHASE 1 SCOPE: interfaces and the session abstraction only. Concrete
 * implementations (password hashing/verification, OTP, MFA enrollment,
 * passkeys, login/logout flows) ship in Phase 3. Defining the interfaces
 * now lets every later factor be added additively.
 */

export type AuthFactorType = "PASSWORD" | "OTP" | "TOTP" | "PASSKEY";

export interface SessionRecord {
  id: string;
  userId: string;
  issuedAt: Date;
  expiresAt: Date;
  mfaVerified: boolean;
  /** IP/user-agent captured at issuance for SecurityEvent correlation later. */
  ip?: string;
  userAgent?: string;
}

/**
 * SessionStore abstracts where sessions live (in-memory for local dev today,
 * Redis-backed in production later) so nothing above this interface changes
 * when that swap happens.
 */
export interface SessionStore {
  create(input: Omit<SessionRecord, "id">): Promise<SessionRecord>;
  get(sessionId: string): Promise<SessionRecord | null>;
  revoke(sessionId: string): Promise<void>;
  revokeAllForUser(userId: string): Promise<void>;
}

/**
 * AuthProvider abstracts how a factor is verified. Password auth is the
 * only implementation until Phase 3; OTP/TOTP/passkey providers implement
 * the same interface so the login flow doesn't special-case each factor.
 */
export interface AuthProvider {
  type: AuthFactorType;
  verify(userId: string, credential: string): Promise<boolean>;
}

/**
 * Resolves a validated session into the full ActorContext used by
 * authorization and governance. This is the single seam between "who is
 * this session" and "what can this actor do" — permission/role resolution
 * happens here, not scattered across route handlers.
 */
export interface ActorContextResolver {
  resolve(sessionId: string, correlationId: string): Promise<ActorContext | null>;
}
