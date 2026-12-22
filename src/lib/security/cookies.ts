import { isProduction } from "@/config/runtime";

/**
 * Centralized secure cookie configuration. Every cookie the application
 * sets (session id today; CSRF token, locale preference, etc. as they're
 * added) should use this helper rather than hand-rolling options, so the
 * security posture (httpOnly, sameSite, secure) is consistent everywhere.
 */
export const SESSION_COOKIE_NAME = "hp_session";

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax" as const,
    path: "/",
    // maxAge is set per-session at issuance time (Phase 3); this is the
    // shared baseline for anything not otherwise specified.
    maxAge: 60 * 60 * 24 * 7, // 7 days
  };
}
