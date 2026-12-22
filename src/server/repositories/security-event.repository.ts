import { prisma } from "@/lib/db/client";
import type { Prisma } from "@/generated/prisma/client";

/**
 * Mirrors the `SecurityEventType` enum in prisma/schema.prisma. This is a
 * hand-maintained duplicate rather than an import from the generated
 * Prisma client — repositories are allowed to import the generated client
 * (see eslint.config.mjs), but this file predates confirming the generated
 * client's exact enum export path in this environment (prisma generate
 * cannot run here — see README "Known environment-specific limitation").
 * CAUTION: this union must be kept in sync with the schema by hand; a
 * previous edit already fell out of sync once (see Phase 4 notes in
 * docs/security/phase-4-rbac.md) and TypeScript caught it immediately.
 * On a machine with normal network access, prefer generating the client
 * and importing `SecurityEventType` from it directly to eliminate this
 * duplication permanently.
 */
export type SecurityEventType =
  | "LOGIN_SUCCEEDED"
  | "LOGIN_FAILED"
  | "LOGOUT"
  | "ACCOUNT_LOCKED"
  | "PASSWORD_CHANGED"
  | "PASSWORD_RESET_REQUESTED"
  | "PASSWORD_RESET_COMPLETED"
  | "EMAIL_VERIFIED"
  | "SESSION_REVOKED"
  | "ALL_SESSIONS_REVOKED"
  | "ROLE_CREATED"
  | "ROLE_UPDATED"
  | "ROLE_DELETED"
  | "ROLE_PERMISSIONS_CHANGED"
  | "USER_ROLE_ASSIGNED"
  | "USER_ROLE_REVOKED"
  | "USER_SUSPENDED"
  | "USER_REACTIVATED"
  | "PORTAL_ACCESS_DENIED"
  | "CONSENT_CHANGED"
  | "PRIVACY_REQUEST_CREATED"
  | "PRIVACY_REQUEST_RESOLVED"
  | "BREAK_GLASS_ACTIVATED"
  | "BREAK_GLASS_REVIEWED"
  | "BREAK_GLASS_REVOKED";

export const securityEventRepository = {
  async record(input: {
    userId?: string;
    type: SecurityEventType;
    ip?: string;
    userAgent?: string;
    metadata?: Record<string, unknown>;
  }) {
    return prisma.securityEvent.create({
      data: {
        type: input.type,
        userId: input.userId ?? null,
        ip: input.ip ?? null,
        userAgent: input.userAgent ?? null,
        metadata: input.metadata as Prisma.InputJsonValue | undefined,
      },
    });
  },

  async listForUser(userId: string, limit = 20) {
    return prisma.securityEvent.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  },
};
