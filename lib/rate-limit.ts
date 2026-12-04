import { createHash } from "node:crypto";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const PER_IP_HOURLY = 3;

const PER_IP_DAILY = 10;

const GLOBAL_DAILY = 25;

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

export type RateLimitResult = {
  allowed: boolean;
  retryAfterSeconds: number;
};

export function hashIp(ip: string): string {
  return createHash("sha256").update(ip).digest("hex");
}

let upstashLimiters: {
  ipHourly: Ratelimit;
  ipDaily: Ratelimit;
  global: Ratelimit;
} | null = null;

function getUpstash() {
  if (upstashLimiters) return upstashLimiters;

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url && !token) return null;
  if (!url || !token) throw new Error("Incomplete Upstash configuration");

  const redis = new Redis({ url, token });
  const options = { redis, analytics: false, timeout: 2000 };

  upstashLimiters = {
    ipHourly: new Ratelimit({
      ...options,
      limiter: Ratelimit.slidingWindow(PER_IP_HOURLY, "1 h"),
      prefix: "contact:ip:hour",
    }),
    ipDaily: new Ratelimit({
      ...options,
      limiter: Ratelimit.slidingWindow(PER_IP_DAILY, "1 d"),
      prefix: "contact:ip:day",
    }),
    global: new Ratelimit({
      ...options,
      limiter: Ratelimit.slidingWindow(GLOBAL_DAILY, "1 d"),
      prefix: "contact:global:day",
    }),
  };

  return upstashLimiters;
}

type Bucket = { count: number; resetAt: number };
const memory = new Map<string, Bucket>();

function memoryLimit(key: string): RateLimitResult {
  const now = Date.now();
  for (const [existingKey, bucket] of memory) {
    if (bucket.resetAt <= now) memory.delete(existingKey);
  }

  const windows = [
    [`h:${key}`, PER_IP_HOURLY, HOUR_MS],
    [`d:${key}`, PER_IP_DAILY, DAY_MS],
    ["g:all", GLOBAL_DAILY, DAY_MS],
  ] as const;
  const result = toResult(windows.map(([bucketKey, max]) => {
    const bucket = memory.get(bucketKey);
    return { success: !bucket || bucket.count < max, reset: bucket?.resetAt ?? now };
  }));
  if (!result.allowed) return result;

  for (const [bucketKey, , windowMs] of windows) {
    const bucket = memory.get(bucketKey);
    if (bucket) bucket.count++;
    else memory.set(bucketKey, { count: 1, resetAt: now + windowMs });
  }
  return result;
}

function toResult(results: { success: boolean; reset: number; reason?: string }[]): RateLimitResult {
  if (results.some((result) => result.reason === "timeout")) throw new Error("Rate limit timed out");
  const blocked = results.filter((result) => !result.success);
  if (blocked.length === 0) return { allowed: true, retryAfterSeconds: 0 };

  const reset = Math.max(...blocked.map((result) => result.reset));
  return {
    allowed: false,
    retryAfterSeconds: Math.max(1, Math.ceil((reset - Date.now()) / 1000)),
  };
}

let warned = false;

export async function rateLimitSubmission(
  ip: string
): Promise<RateLimitResult | { unavailable: true }> {
  const key = hashIp(ip);
  try {
    const upstash = getUpstash();
    if (!upstash) return memoryLimit(key);
    const perIp = toResult(await Promise.all([
      upstash.ipHourly.limit(key),
      upstash.ipDaily.limit(key),
    ]));
    if (!perIp.allowed) return perIp;
    return toResult([await upstash.global.limit("all")]);
  } catch {
    if (!warned) {
      console.warn("[rate-limit] Upstash is unavailable or misconfigured");
      warned = true;
    }
    return { unavailable: true };
  }
}
