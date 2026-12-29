// Best-effort abuse guard for the public receipt endpoint, so nobody can drain the free Gemini quota.
//
// The counters live in memory. On Vercel every warm instance keeps its own counters and they reset
// on a cold start, so this is a first line of defence only. In production also add a Vercel Firewall
// rate-limit rule for /api/parse-receipt, and keep GEMINI_API_KEY in an AI Studio project that never
// has billing enabled, so the worst case is a paused free quota rather than a bill.

const MINUTE_MS = 60_000;
const DAY_MS = 24 * 60 * MINUTE_MS;
const DEFAULT_DAILY_CAP = 1000;
const MAX_TRACKED_IPS = 10_000;

export interface RateLimitOptions {
  /** Requests one IP may make in any 60-second window. */
  perMinute?: number;
  /** Requests one IP may make in any 24-hour window. */
  perDay?: number;
  /** Requests all clients together may make per UTC day. Defaults to DAILY_REQUEST_CAP or 1000. */
  dailyCap?: number;
}

export type RateLimitResult = { allowed: true } | { allowed: false; retryAfterSec: number };

export const RATE_LIMITED_RESPONSE = {
  success: false,
  error: "Too many receipts scanned. Please wait a bit and try again.",
  errorType: "RATE_LIMITED",
} as const;

function envDailyCap(): number {
  const cap = Number(process.env.DAILY_REQUEST_CAP);
  return Number.isInteger(cap) && cap > 0 ? cap : DEFAULT_DAILY_CAP;
}

export function createRateLimiter({ perMinute = 5, perDay = 50, dailyCap }: RateLimitOptions = {}) {
  const hitsByIp = new Map<string, number[]>();
  let day = -1;
  let dayCount = 0;

  function forgetIdleIps(now: number) {
    for (const [ip, hits] of hitsByIp) {
      if (hits[hits.length - 1] <= now - DAY_MS) hitsByIp.delete(ip);
    }
  }

  return function check(ip: string, now = Date.now()): RateLimitResult {
    const today = Math.floor(now / DAY_MS);
    if (today !== day) {
      day = today;
      dayCount = 0;
    }
    if (dayCount >= (dailyCap ?? envDailyCap())) {
      return { allowed: false, retryAfterSec: Math.ceil(((today + 1) * DAY_MS - now) / 1000) };
    }

    const hits = (hitsByIp.get(ip) ?? []).filter((t) => t > now - DAY_MS);
    const lastMinute = hits.filter((t) => t > now - MINUTE_MS);
    if (lastMinute.length >= perMinute) {
      return { allowed: false, retryAfterSec: Math.ceil((lastMinute[0] + MINUTE_MS - now) / 1000) };
    }
    if (hits.length >= perDay) {
      return { allowed: false, retryAfterSec: Math.ceil((hits[0] + DAY_MS - now) / 1000) };
    }

    hits.push(now);
    hitsByIp.set(ip, hits);
    dayCount++;
    if (hitsByIp.size > MAX_TRACKED_IPS) forgetIdleIps(now);
    return { allowed: true };
  };
}

/** The shared limiter used by the Vercel function and the dev server. */
export const checkRateLimit = createRateLimiter();
