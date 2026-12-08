/* In-memory sliding-window rate limiter.
   Good enough for a single instance / low-traffic portfolio. On serverless platforms each
   warm instance keeps its own window, so limits are per-instance (documented in README).
   Swap for Upstash/Redis if traffic ever justifies it. */

type Bucket = number[];
const buckets = new Map<string, Bucket>();
let lastSweep = Date.now();

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  if (now - lastSweep > 60_000) {
    for (const [k, b] of buckets) if (!b.length || now - b[b.length - 1] > windowMs) buckets.delete(k);
    lastSweep = now;
  }
  const bucket = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (bucket.length >= limit) {
    buckets.set(key, bucket);
    return { ok: false as const, retryAfter: Math.ceil((windowMs - (now - bucket[0])) / 1000), remaining: 0 };
  }
  bucket.push(now);
  buckets.set(key, bucket);
  return { ok: true as const, retryAfter: 0, remaining: limit - bucket.length };
}

export function clientKey(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  const ip = fwd?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "anon";
  return ip;
}
