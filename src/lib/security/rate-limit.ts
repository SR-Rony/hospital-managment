/**
 * Rate-limit abstraction.
 *
 * The interface is provider-agnostic so a Redis-backed implementation can
 * replace the in-memory dev implementation in production without changing
 * any call site (login, password reset, etc. — wired up in Phase 3).
 */
export interface RateLimiter {
  /** Returns true if the action is allowed, false if the limit was exceeded. */
  consume(key: string): Promise<{ allowed: boolean; remaining: number }>;
}

interface Bucket {
  count: number;
  resetAt: number;
}

/**
 * In-memory limiter for local development and tests. NOT suitable for
 * production (does not share state across instances) — swap for a
 * Redis-backed implementation behind the same interface before deploying
 * multi-instance.
 */
export class InMemoryRateLimiter implements RateLimiter {
  private readonly buckets = new Map<string, Bucket>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
  ) {}

  async consume(key: string): Promise<{ allowed: boolean; remaining: number }> {
    const now = Date.now();
    const existing = this.buckets.get(key);

    if (!existing || existing.resetAt <= now) {
      this.buckets.set(key, { count: 1, resetAt: now + this.windowMs });
      return { allowed: true, remaining: this.limit - 1 };
    }

    if (existing.count >= this.limit) {
      return { allowed: false, remaining: 0 };
    }

    existing.count += 1;
    return { allowed: true, remaining: this.limit - existing.count };
  }
}

/** Default limiter for authentication-adjacent endpoints: 10 attempts / 5 minutes. */
export const authRateLimiter = new InMemoryRateLimiter(10, 5 * 60 * 1000);
