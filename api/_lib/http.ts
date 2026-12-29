// HTTP helpers shared by the Vercel function (api/parse-receipt.ts) and the local dev server.
import type { IncomingHttpHeaders } from "node:http";
import type { ParseErrorType } from "./receipt-parser";

export const ERROR_STATUS: Record<ParseErrorType, number> = {
  BAD_REQUEST: 400,
  INVALID_RECEIPT: 422,
  RATE_LIMITED: 429,
  CONFIG_ERROR: 500,
  API_ERROR: 502,
};

// Used when ALLOWED_ORIGINS is unset: Expo web dev servers on any local port.
const DEV_ORIGINS = ["http://localhost:*", "http://127.0.0.1:*"];

function allowedOrigins(): string[] {
  const fromEnv = process.env.ALLOWED_ORIGINS?.split(",").map((o) => o.trim()).filter(Boolean);
  return fromEnv?.length ? fromEnv : DEV_ORIGINS;
}

/** Exact match, or a pattern ending in ":*" that matches any port of that host. */
export function isOriginAllowed(origin: string): boolean {
  return allowedOrigins().some((pattern) => {
    if (!pattern.endsWith(":*")) return pattern === origin;
    const prefix = pattern.slice(0, -1);
    return origin.startsWith(prefix) && /^\d{1,5}$/.test(origin.slice(prefix.length));
  });
}

/**
 * CORS headers for one request. The native app sends no Origin, so it never needs them; a browser
 * only gets Access-Control-Allow-Origin back when its origin is on the allowlist.
 */
export function corsHeaders(origin: string | undefined): Record<string, string> {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    Vary: "Origin",
  };
  if (origin && isOriginAllowed(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
}

/** The caller's IP: x-real-ip, else the first x-forwarded-for hop, else the socket address. */
export function clientIp(headers: IncomingHttpHeaders, socketAddress?: string): string {
  const first = (value: string | string[] | undefined) =>
    (Array.isArray(value) ? value[0] : value)?.split(",")[0]?.trim();
  return first(headers["x-real-ip"]) || first(headers["x-forwarded-for"]) || socketAddress || "unknown";
}
