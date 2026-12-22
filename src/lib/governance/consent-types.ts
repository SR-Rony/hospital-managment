/**
 * Mirrors the `ConsentPurpose`/`ConsentStatus` enums in prisma/schema.prisma.
 * Kept as plain TS types (not imported from the generated Prisma client)
 * so governance policy modules stay dependency-free and importable from
 * anywhere, not just repositories. See the same caveat documented in
 * src/server/repositories/security-event.repository.ts — keep in sync by
 * hand, and prefer generating+importing the real enum once this
 * environment's `prisma generate` limitation no longer applies elsewhere.
 */
export type ConsentPurpose =
  | "TREATMENT"
  | "DATA_SHARING_INSURER"
  | "RESEARCH"
  | "MARKETING_COMMUNICATIONS";

export type ConsentStatus = "GRANTED" | "REVOKED";
