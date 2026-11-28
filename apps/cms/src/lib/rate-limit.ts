/**
 * Rate limiter port + fixed-window in-memory adapter.
 * Phase 2b: swap for a Redis adapter (redis is already in docker-compose) when
 * the CMS runs on more than one instance.
 */
export interface RateLimiter {
  /** Returns true when the request is allowed. */
  hit(key: string): boolean;
}

export class InMemoryRateLimiter implements RateLimiter {
  private readonly windows = new Map<string, { start: number; count: number }>();

  constructor(
    private readonly limit: number,
    private readonly windowMs = 60_000,
    private readonly now: () => number = Date.now,
  ) {}

  hit(key: string): boolean {
    const now = this.now();
    const current = this.windows.get(key);
    if (!current || now - current.start >= this.windowMs) {
      this.windows.set(key, { start: now, count: 1 });
      this.prune(now);
      return true;
    }
    current.count += 1;
    return current.count <= this.limit;
  }

  private prune(now: number) {
    if (this.windows.size < 10_000) return;
    for (const [key, value] of this.windows) {
      if (now - value.start >= this.windowMs) this.windows.delete(key);
    }
  }
}

/**
 * Client IP used ONLY as a rate-limit key (never logged).
 * The left-most X-Forwarded-For entries are client-controlled, so we take the
 * entry appended by our own reverse proxy: `trustedHops` from the right.
 * With no trusted proxy (local dev) every request shares one bucket.
 */
export function clientKey(headers: Headers, trustedHops = 0): string {
  if (trustedHops <= 0) return 'direct';
  const chain = (headers.get('x-forwarded-for') ?? '').split(',').map((v) => v.trim()).filter(Boolean);
  return chain[chain.length - trustedHops] ?? 'unknown';
}
