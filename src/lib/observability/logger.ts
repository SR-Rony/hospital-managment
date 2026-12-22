import { isProduction } from "@/config/runtime";

type LogLevel = "debug" | "info" | "warn" | "error";

interface LogFields {
  correlationId?: string;
  userId?: string;
  [key: string]: unknown;
}

/**
 * Structured logging abstraction. Every log line is a single JSON object in
 * production (ready to ship to an aggregator later) and a readable line in
 * development. Nothing in the codebase should call console.log directly for
 * anything user-facing or security-relevant — use this module so log
 * shape stays consistent and swappable for a real provider later.
 *
 * NEVER log: passwords, session tokens, full patient objects, or raw
 * request bodies containing HIGHLY_SENSITIVE_HEALTHCARE fields.
 */
function write(level: LogLevel, message: string, fields: LogFields = {}): void {
  const entry = {
    level,
    message,
    timestamp: new Date().toISOString(),
    ...fields,
  };

  if (isProduction) {
    console[level === "debug" ? "log" : level](JSON.stringify(entry));
  } else {
    console[level === "debug" ? "log" : level](`[${level.toUpperCase()}] ${message}`, fields);
  }
}

export const logger = {
  debug: (message: string, fields?: LogFields) => write("debug", message, fields),
  info: (message: string, fields?: LogFields) => write("info", message, fields),
  warn: (message: string, fields?: LogFields) => write("warn", message, fields),
  error: (message: string, fields?: LogFields) => write("error", message, fields),
};
