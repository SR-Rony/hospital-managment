/**
 * Client-safe runtime flags.
 *
 * NODE_ENV is inlined by Next.js / bundlers on both server and client.
 * Secret-bearing config lives in `env.ts` and must never be imported from
 * Client Components (or any module they pull in).
 */
export const isProduction = process.env.NODE_ENV === "production";
export const isDevelopment = process.env.NODE_ENV === "development";
export const isTest = process.env.NODE_ENV === "test";
