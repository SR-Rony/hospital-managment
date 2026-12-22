import "server-only";
import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { requireActor, getClientMeta } from "@/lib/auth/session";
import { isRoleAllowedForPortal, type PortalKey } from "@/config/portal-nav";
import { securityEventRepository } from "@/server/repositories/security-event.repository";
import type { ActorContext } from "@/types/actor-context";

/**
 * The real authorization gate for portal routes: requires authentication
 * (via requireActor) AND checks the actor's roles against the portal's
 * allowed-roles list (PORTAL_ALLOWED_ROLES). This is what closes the Phase
 * 3 gap — every portal route now genuinely enforces "is this the right
 * role for this portal," not just "is someone logged in."
 *
 * A denied attempt is logged (PORTAL_ACCESS_DENIED) before redirecting to
 * /forbidden — visibility into repeated wrong-portal attempts is itself a
 * security signal, not just a UX nicety.
 *
 * Still NOT full resource-level authorization (e.g. "can this doctor see
 * this specific patient") — that's evaluated per-operation via `can()` and
 * `resolvePatientScope()` once patient-linked features exist (Phase 7+).
 * This function only answers "does this actor's role belong in this
 * portal at all."
 */
export async function requirePortalAccess(portal: PortalKey): Promise<ActorContext> {
  const actor = await requireActor();

  if (!isRoleAllowedForPortal(portal, actor.roles)) {
    const meta = await getClientMeta();
    await securityEventRepository.record({
      userId: actor.userId,
      type: "PORTAL_ACCESS_DENIED",
      ip: meta.ip,
      userAgent: meta.userAgent,
      metadata: { portal, roles: actor.roles },
    });

    const locale = await getLocale();
    redirect({ href: "/forbidden", locale });
  }

  return actor;
}
