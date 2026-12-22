/**
 * Generates a per-request correlation id. Threaded through ActorContext,
 * logs, AccessLog/AuditLog/SecurityEvent/GovernanceDecisionLog (from Phase
 * 5 onward) so a single incident can be reconstructed across all of them.
 *
 * Uses the Web Crypto API (available globally in both the Node.js and Edge
 * runtimes) rather than Node's `crypto` module, so this function is safe
 * to import from code that may run in either runtime (e.g. src/proxy.ts).
 */
export function generateCorrelationId(): string {
  return crypto.randomUUID();
}
