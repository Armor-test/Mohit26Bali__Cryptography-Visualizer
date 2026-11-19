import { isIP } from "node:net";

// A small sliding-window rate limiter kept in server memory. It is good enough for one server process (local use,
// a single container). On serverless hosting every instance has its own memory, so the limits become per-instance;
// use a shared store (Redis/Upstash) there if abuse becomes a problem.

const MAX_TRACKED_KEYS = 5_000;
const windows = new Map<string, number[]>();

export interface RateLimitResult {
  allowed: boolean;
  /** seconds until a request would be accepted again (0 when allowed) */
  retryAfterSeconds: number;
}

/** Counts one request against `key`. Returns allowed=false (and does NOT count it) when the window is full. */
export function hitRateLimit(key: string, limit: number, windowMs: number, now = Date.now()): RateLimitResult {
  const cutoff = now - windowMs;
  const hits = (windows.get(key) ?? []).filter((t) => t > cutoff);

  if (hits.length >= limit) {
    windows.set(key, hits);
    return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((hits[0] + windowMs - now) / 1000)) };
  }

  hits.push(now);
  windows.set(key, hits);
  if (windows.size > MAX_TRACKED_KEYS) prune(now);
  return { allowed: true, retryAfterSeconds: 0 };
}

/** Checks several limits for one request; nothing is counted unless ALL of them allow it. */
export function hitAll(
  checks: { key: string; limit: number; windowMs: number }[],
  now = Date.now()
): RateLimitResult {
  for (const { key, limit, windowMs } of checks) {
    const hits = (windows.get(key) ?? []).filter((t) => t > now - windowMs);
    if (hits.length >= limit) {
      return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((hits[0] + windowMs - now) / 1000)) };
    }
  }
  for (const { key, limit, windowMs } of checks) hitRateLimit(key, limit, windowMs, now);
  return { allowed: true, retryAfterSeconds: 0 };
}

function prune(now: number) {
  for (const [key, hits] of windows) {
    // the longest window used anywhere is 24 hours
    if (!hits.length || hits[hits.length - 1] < now - 24 * 3_600_000) windows.delete(key);
  }
  // still too many (a flood of distinct keys): drop the oldest entries
  if (windows.size > MAX_TRACKED_KEYS) {
    const overflow = windows.size - MAX_TRACKED_KEYS;
    let removed = 0;
    for (const key of windows.keys()) {
      if (removed++ >= overflow) break;
      windows.delete(key);
    }
  }
}

/** Test helpers. */
export function resetRateLimits() {
  windows.clear();
}

export function trackedKeyCount(): number {
  return windows.size;
}

/**
 * The caller's address from `X-Forwarded-For`, believed only behind a KNOWN number of trusted proxies: each proxy
 * appends the address it saw, so with N proxies the real client is the Nth entry from the RIGHT; everything to its
 * left was written by the client and is ignored. With 0 trusted proxies the header is not trusted at all.
 */
export function clientIp(forwardedFor: string | null, trustedHops: number): string {
  if (!forwardedFor || !Number.isInteger(trustedHops) || trustedHops < 1) return "unknown";
  const entries = forwardedFor.split(",").map((e) => e.trim()).filter(Boolean);
  if (entries.length === 0) return "unknown";
  const candidate = entries[entries.length - trustedHops] ?? entries[0];
  return isIP(candidate) ? candidate : "unknown";
}
