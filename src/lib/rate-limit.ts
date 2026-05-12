import { NextResponse } from "next/server";

type RateLimitOptions = {
  key: string;
  limit: number;
  windowMs: number;
};

type RateLimitResult =
  | {
      ok: true;
      remaining: number;
      resetAt: number;
    }
  | {
      ok: false;
      remaining: 0;
      resetAt: number;
      retryAfterSeconds: number;
    };

type Bucket = {
  hits: number;
  resetAt: number;
};

const buckets = new Map<string, Bucket>();

function cleanupExpired(now: number) {
  for (const [key, bucket] of buckets.entries()) {
    if (bucket.resetAt <= now) {
      buckets.delete(key);
    }
  }
}

export function getClientIp(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) return firstIp;
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  return "unknown";
}

export function takeRateLimit(options: RateLimitOptions): RateLimitResult {
  const now = Date.now();
  cleanupExpired(now);

  const existing = buckets.get(options.key);
  const current =
    !existing || existing.resetAt <= now
      ? {
          hits: 0,
          resetAt: now + options.windowMs,
        }
      : existing;

  current.hits += 1;
  buckets.set(options.key, current);

  if (current.hits > options.limit) {
    return {
      ok: false,
      remaining: 0,
      resetAt: current.resetAt,
      retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }

  return {
    ok: true,
    remaining: Math.max(0, options.limit - current.hits),
    resetAt: current.resetAt,
  };
}

export function withRateLimitHeaders<T extends NextResponse>(response: T, result: RateLimitResult) {
  response.headers.set("X-RateLimit-Remaining", String(result.remaining));
  response.headers.set("X-RateLimit-Reset", String(result.resetAt));

  if (!result.ok) {
    response.headers.set("Retry-After", String(result.retryAfterSeconds));
  }

  return response;
}

export function createRateLimitKey(request: Request, scope: string, identity?: string) {
  const ip = getClientIp(request);
  return `${scope}:${identity?.trim().toLowerCase() || ip}`;
}
