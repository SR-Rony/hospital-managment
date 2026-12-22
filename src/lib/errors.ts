/**
 * Centralized application error hierarchy.
 *
 * Route Handlers / Server Actions catch these and map them to safe,
 * user-facing responses via `toSafeErrorResponse`. Raw error messages or
 * stack traces are never sent to the client in production.
 */
export class ApplicationError extends Error {
  readonly code: string;
  readonly statusCode: number;

  constructor(message: string, code: string, statusCode = 500) {
    super(message);
    this.name = "ApplicationError";
    this.code = code;
    this.statusCode = statusCode;
  }
}

export class ValidationError extends ApplicationError {
  readonly issues: unknown;
  constructor(message: string, issues?: unknown) {
    super(message, "VALIDATION_ERROR", 400);
    this.name = "ValidationError";
    this.issues = issues;
  }
}

export class AuthenticationError extends ApplicationError {
  constructor(message = "Authentication required") {
    super(message, "AUTHENTICATION_ERROR", 401);
    this.name = "AuthenticationError";
  }
}

export class AuthorizationDeniedError extends ApplicationError {
  constructor(message = "You do not have permission to perform this action") {
    super(message, "AUTHORIZATION_ERROR", 403);
    this.name = "AuthorizationDeniedError";
  }
}

export class NotFoundError extends ApplicationError {
  constructor(message = "Resource not found") {
    super(message, "NOT_FOUND", 404);
    this.name = "NotFoundError";
  }
}

export class ConflictError extends ApplicationError {
  constructor(message = "Conflicting operation") {
    super(message, "CONFLICT", 409);
    this.name = "ConflictError";
  }
}

export class GovernanceError extends ApplicationError {
  constructor(message = "This operation was blocked by governance policy") {
    super(message, "GOVERNANCE_DENIED", 403);
    this.name = "GovernanceError";
  }
}

import { isProduction } from "@/config/runtime";
import { logger } from "@/lib/observability/logger";

export interface SafeErrorResponse {
  error: { code: string; message: string };
}

/**
 * Converts any thrown value into a safe, user-facing response shape while
 * logging the full detail server-side. Never leaks stack traces or raw
 * internal messages for unexpected errors.
 */
export function toSafeErrorResponse(err: unknown, correlationId?: string): SafeErrorResponse {
  if (err instanceof ApplicationError) {
    return { error: { code: err.code, message: err.message } };
  }

  logger.error("Unhandled error", {
    correlationId,
    error: err instanceof Error ? err.message : String(err),
    stack: !isProduction && err instanceof Error ? err.stack : undefined,
  });

  return {
    error: {
      code: "INTERNAL_ERROR",
      message: "Something went wrong. Please try again or contact support.",
    },
  };
}
