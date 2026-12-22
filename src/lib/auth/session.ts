import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { SESSION_COOKIE_NAME, sessionCookieOptions } from "@/lib/security/cookies";
import { generateSecureToken, hashToken } from "@/lib/auth/tokens";
import { generateCorrelationId } from "@/lib/observability/correlation-id";
import { sessionRepository } from "@/server/repositories/session.repository";
import {
  extractRolesAndPermissions,
  type UserAccessRow,
} from "@/server/repositories/user.repository";
import type { ActorContext } from "@/types/actor-context";

/**
 * The seam between framework-specific request/response concerns (cookies,
 * redirects) and the framework-agnostic auth.service. Server Actions call
 * `createSession`/`destroyCurrentSession` after the service confirms the
 * business-logic outcome; Server Components call `getCurrentActor`/
 * `requireActor` to read the current session. Nothing in `auth.service.ts`
 * touches `next/headers` — this file is the only place that does, so a
 * future non-Next.js consumer of the service layer wouldn't need to change.
 */

export async function getClientMeta(): Promise<{ ip?: string; userAgent?: string }> {
  const store = await headers();
  const forwardedFor = store.get("x-forwarded-for");
  return {
    ip: forwardedFor?.split(",")[0]?.trim(),
    userAgent: store.get("user-agent") ?? undefined,
  };
}

export async function createSession(userId: string): Promise<void> {
  const token = generateSecureToken();
  const tokenHash = hashToken(token);
  const { maxAge } = sessionCookieOptions();
  const expiresAt = new Date(Date.now() + maxAge * 1000);
  const meta = await getClientMeta();

  await sessionRepository.create({
    userId,
    tokenHash,
    expiresAt,
    ip: meta.ip,
    userAgent: meta.userAgent,
  });

  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, token, { ...sessionCookieOptions(), expires: expiresAt });
}

export async function destroyCurrentSession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  if (token) {
    await sessionRepository.revokeByTokenHash(hashToken(token));
  }
  store.delete(SESSION_COOKIE_NAME);
}

/**
 * Resolves the current request's ActorContext from the session cookie, or
 * null if there is no valid session. Safe to call from any Server
 * Component (read-only — does not mutate cookies).
 *
 * Wrapped in React's `cache()` so multiple call sites within the same
 * request (e.g. a portal layout's auth guard and a page that also needs
 * the actor) share one session lookup instead of querying the database
 * once per call site.
 */
export const getCurrentActor = cache(async (): Promise<ActorContext | null> => {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const session = await sessionRepository.findActiveByTokenHash(hashToken(token));
  if (!session) return null;

  const user = session.user;
  if (!user || user.deletedAt || user.status !== "ACTIVE") return null;

  const { roles, permissions } = extractRolesAndPermissions(user as unknown as UserAccessRow);

  const actor: ActorContext = {
    userId: user.id,
    email: user.email,
    fullName: user.fullName,
    status: user.status,
    // v1 single-organization assumption (see docs/architecture): derived
    // from facility once a facility is set; empty string is a documented
    // placeholder for org-level users with no facility (e.g. a future
    // SUPER_ADMIN with no facility assignment) until Phase 4 formalizes
    // organization resolution on ActorContext.
    organizationId: "",
    facilityId: user.facilityId,
    departmentId: user.departmentId,
    roles,
    permissions,
    patientId: user.patient?.id ?? null,
    correlationId: generateCorrelationId(),
    session: {
      id: session.id,
      issuedAt: session.createdAt.toISOString(),
      expiresAt: session.expiresAt.toISOString(),
      mfaVerified: session.mfaVerified,
    },
  };

  return actor;
});

/**
 * For use in Server Components (portal layouts) that require
 * authentication. Redirects to /login if there is no valid session.
 *
 * This is an AUTHENTICATION gate only ("is someone logged in") — it does
 * NOT check role or permission ("is this the right someone for this
 * portal"). That's Phase 4's job. Every portal layout using this today is
 * therefore only partially protected; do not treat this as complete
 * authorization.
 */
export async function requireActor(): Promise<ActorContext> {
  const actor = await getCurrentActor();
  if (!actor) {
    const locale = await getLocale();
    redirect({ href: "/login", locale });
  }
  // `redirect()` above has return type `never` and throws — this line
  // narrows `actor` to non-null for TypeScript, and only ever runs when
  // `actor` was already truthy.
  return actor as ActorContext;
}
