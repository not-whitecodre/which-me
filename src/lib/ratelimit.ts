/** Tiny in-memory limiter so one visitor cannot drain the free AI quota. */
const hits = new Map<string, number[]>();

export type Limit = { ok: true } | { ok: false; retryAfterSec: number };

export function allow(key: string, max: number, windowMs: number): Limit {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return { ok: false, retryAfterSec: Math.max(1, Math.ceil((recent[0] + windowMs - now) / 1000)) };
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return { ok: true };
}
