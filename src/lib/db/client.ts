import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { env } from "@/config/env";
import { isProduction } from "@/config/runtime";

/**
 * Prisma Client singleton.
 *
 * ARCHITECTURAL BOUNDARY: this module — and the generated client under
 * src/generated/prisma — must only be imported from
 * `src/server/repositories/**`. Services, Server Actions, Route Handlers,
 * and components must never import this file directly.
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createPrismaClient() {
  const adapter = new PrismaPg({ connectionString: env.DATABASE_URL });
  return new PrismaClient({
    adapter,
    log: isProduction ? ["error", "warn"] : ["error", "warn"],
  });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (!isProduction) {
  globalForPrisma.prisma = prisma;
}
