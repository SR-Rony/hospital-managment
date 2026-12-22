import { NextResponse } from "next/server";
import { healthRepository } from "@/server/repositories/health.repository";
import { logger } from "@/lib/observability/logger";
import { generateCorrelationId } from "@/lib/observability/correlation-id";

export const dynamic = "force-dynamic";

/**
 * Health check endpoint for load balancers / uptime monitoring.
 * Verifies the process is up and the database is reachable. Never returns
 * internal error detail — only a boolean-ish status per dependency.
 */
export async function GET() {
  const correlationId = generateCorrelationId();
  const checks: Record<string, "ok" | "error"> = { app: "ok" };

  try {
    await healthRepository.ping();
    checks.database = "ok";
  } catch (err) {
    checks.database = "error";
    logger.error("Health check: database unreachable", {
      correlationId,
      error: err instanceof Error ? err.message : String(err),
    });
  }

  const healthy = Object.values(checks).every((v) => v === "ok");

  return NextResponse.json(
    { status: healthy ? "healthy" : "degraded", checks, timestamp: new Date().toISOString() },
    { status: healthy ? 200 : 503 },
  );
}
