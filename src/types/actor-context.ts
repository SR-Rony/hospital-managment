import type { RoleKey } from "@/config/roles";
import type { PermissionKey } from "@/config/permissions";

/**
 * ActorContext is the single, authoritative shape describing "who is making
 * this request" as it flows from the session boundary through
 * authorization, governance, services, and repositories.
 *
 * Services and repositories accept an ActorContext, never a raw request or
 * session object — this is what makes "never trust the client" enforceable
 * in the type system: there is no code path to a service that skips
 * resolving one of these first.
 */
export interface ActorContext {
  userId: string;
  email: string;
  fullName: string;
  status: "ACTIVE" | "SUSPENDED" | "PENDING_VERIFICATION";

  organizationId: string;
  facilityId: string | null;
  departmentId: string | null;

  roles: RoleKey[];
  permissions: PermissionKey[];

  /** Present when the actor authenticated as a patient (their own record). */
  patientId: string | null;

  /** Correlation id for this request, threaded through logs and audit. */
  correlationId: string;

  /** Session metadata — never contains secrets, only what authorization needs. */
  session: {
    id: string;
    issuedAt: string;
    expiresAt: string;
    mfaVerified: boolean;
  };
}

/** Narrow, explicit type for an unauthenticated request context. */
export interface AnonymousContext {
  correlationId: string;
}

export type RequestContext = ActorContext | AnonymousContext;

export function isAuthenticated(context: RequestContext): context is ActorContext {
  return "userId" in context;
}
