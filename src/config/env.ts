import { z } from "zod";
import { isDevelopment, isProduction, isTest } from "@/config/runtime";

/**
 * Centralized environment validation (server-only).
 *
 * Every environment variable the application depends on must be declared
 * here. Importing `env` anywhere in the codebase guarantees the process
 * fails fast at startup with a clear message instead of surfacing a vague
 * runtime error deep inside a request handler.
 *
 * Do NOT import this module from Client Components. For NODE_ENV flags that
 * are safe on both server and client, use `@/config/runtime` instead.
 *
 * Do NOT read `process.env.X` directly anywhere else in the codebase
 * (except `@/config/runtime` for NODE_ENV).
 */
const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  APP_URL: z.string().url().default("http://localhost:3000"),
  APP_NAME: z.string().min(1).default("Hospital Platform"),
  DATABASE_URL: z
    .string()
    .min(1, "DATABASE_URL is required")
    .refine((v) => v.startsWith("postgresql://") || v.startsWith("postgres://"), {
      message: "DATABASE_URL must be a PostgreSQL connection string",
    }),
  SESSION_SECRET: z
    .string()
    .min(
      32,
      "SESSION_SECRET must be at least 32 characters — generate with `openssl rand -base64 32`",
    ),
});

export type Env = z.infer<typeof envSchema>;

function loadEnv(): Env {
  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
      .join("\n");

    // Intentionally thrown at import time (not caught) so a misconfigured
    // environment fails the build/boot rather than a specific request.
    throw new Error(
      `Invalid environment configuration. Fix the following and restart:\n${issues}\n\nSee .env.example for the full list of required variables.`,
    );
  }

  return parsed.data;
}

export const env = loadEnv();

export { isProduction, isDevelopment, isTest };
