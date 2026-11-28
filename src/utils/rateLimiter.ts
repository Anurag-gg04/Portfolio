export interface RateLimitDecision {
  allowed: boolean;
  retryAfterSeconds: number;
  remaining: number;
}

export interface RateLimiterOptions {
  windowMs: number;
  maxRequests: number;
}

export function createSlidingWindowRateLimiter(options: RateLimiterOptions) {
  const hits = new Map<string, number[]>();

  const prune = (key: string, now: number): number[] => {
    const windowStart = now - options.windowMs;
    const list = hits.get(key);
    if (!list || list.length === 0) return [];
    const active = list.filter((ts) => ts > windowStart);
    if (active.length === 0) {
      hits.delete(key);
    } else {
      hits.set(key, active);
    }
    return active;
  };

  return {
    check(key: string, now = Date.now()): RateLimitDecision {
      // Opportunistically bound map growth
      if (hits.size > 1000) {
        for (const existingKey of hits.keys()) {
          prune(existingKey, now);
        }
      }

      const active = prune(key, now);
      if (active.length >= options.maxRequests) {
        const oldest = active[0];
        const retryAfterMs = Math.max(1000, oldest + options.windowMs - now);
        return {
          allowed: false,
          retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
          remaining: 0,
        };
      }

      active.push(now);
      hits.set(key, active);
      return {
        allowed: true,
        retryAfterSeconds: 0,
        remaining: Math.max(0, options.maxRequests - active.length),
      };
    },
  };
}
