import createMiddleware from "next-intl/middleware";
import type { NextRequest } from "next/server";
import { routing } from "@/i18n/routing";
import { generateCorrelationId } from "@/lib/observability/correlation-id";

const intlMiddleware = createMiddleware(routing);

const CORRELATION_HEADER = "x-correlation-id";

/**
 * Proxy (Next.js 16's renamed successor to Middleware) handles only
 * coarse, request-wide concerns: locale resolution and request
 * correlation. It intentionally does NOT perform authorization —
 * fine-grained permission/scope/governance checks always happen
 * server-side at the Server Action / Route Handler / Service boundary, not
 * here. Treating this layer as sufficient authorization is exactly the
 * "frontend/edge-only protection" anti-pattern the architecture forbids.
 */
export default function proxy(request: NextRequest) {
  const response = intlMiddleware(request);

  const correlationId = request.headers.get(CORRELATION_HEADER) ?? generateCorrelationId();
  response.headers.set(CORRELATION_HEADER, correlationId);

  return response;
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
