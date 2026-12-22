export const BREAK_GLASS_TTL_MS = 60 * 60 * 1000; // 1 hour

/**
 * The resource types a break-glass grant can ever cover. This is the hard
 * ceiling — computeScope() below only ever returns a subset of this list,
 * never something outside it, and it deliberately does not include
 * anything equivalent to "everything." As clinical resources are added in
 * later phases (medical_record, lab_result, etc.), they're added here
 * explicitly, not implied.
 */
const BREAK_GLASS_ELIGIBLE_RESOURCES = ["patient_administrative", "patient_contact"] as const;
export type BreakGlassEligibleResource = (typeof BREAK_GLASS_ELIGIBLE_RESOURCES)[number];

/**
 * Computes the minimum resource scope implied by a stated reason. v1's
 * only eligible resources are administrative/contact info (no clinical
 * records exist yet to scope into) — this always returns the same minimal
 * set today, but the function exists now so later phases extend the
 * keyword→resource mapping instead of inventing a new mechanism once
 * medical_record/lab_result/etc. are real resources worth breaking glass
 * into.
 */
export function computeBreakGlassScope(_reason: string): BreakGlassEligibleResource[] {
  return ["patient_administrative", "patient_contact"];
}

export function computeBreakGlassExpiry(activatedAt: Date = new Date()): Date {
  return new Date(activatedAt.getTime() + BREAK_GLASS_TTL_MS);
}

export function isBreakGlassExpired(expiresAt: Date, now: Date = new Date()): boolean {
  return expiresAt <= now;
}
