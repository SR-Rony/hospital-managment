import { describe, it, expect } from "vitest";
import { z } from "zod";

// Re-implements the same schema shape as src/config/env.ts to test the
// validation behavior in isolation, without triggering the module-level
// throw-on-import side effect of the real module (which would make
// negative-path testing awkward). The real module is exercised indirectly
// by every other test that imports code depending on `env`.
const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  APP_URL: z.string().url().default("http://localhost:3000"),
  APP_NAME: z.string().min(1).default("Hospital Platform"),
  DATABASE_URL: z
    .string()
    .min(1)
    .refine((v) => v.startsWith("postgresql://") || v.startsWith("postgres://")),
  SESSION_SECRET: z.string().min(32),
});

describe("environment validation", () => {
  it("accepts a valid configuration", () => {
    const result = envSchema.safeParse({
      DATABASE_URL: "postgresql://user:pass@localhost:5432/db",
      SESSION_SECRET: "a".repeat(32),
    });
    expect(result.success).toBe(true);
  });

  it("rejects a missing DATABASE_URL", () => {
    const result = envSchema.safeParse({
      SESSION_SECRET: "a".repeat(32),
    });
    expect(result.success).toBe(false);
  });

  it("rejects a non-PostgreSQL DATABASE_URL", () => {
    const result = envSchema.safeParse({
      DATABASE_URL: "mysql://user:pass@localhost:3306/db",
      SESSION_SECRET: "a".repeat(32),
    });
    expect(result.success).toBe(false);
  });

  it("rejects a SESSION_SECRET shorter than 32 characters", () => {
    const result = envSchema.safeParse({
      DATABASE_URL: "postgresql://user:pass@localhost:5432/db",
      SESSION_SECRET: "too-short",
    });
    expect(result.success).toBe(false);
  });
});
