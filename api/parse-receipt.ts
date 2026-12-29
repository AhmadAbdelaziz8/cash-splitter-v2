import type { VercelRequest, VercelResponse } from "@vercel/node";
import { clientIp, corsHeaders, ERROR_STATUS, isOriginAllowed } from "./_lib/http";
import { checkRateLimit, RATE_LIMITED_RESPONSE } from "./_lib/rate-limit";
import { parseReceipt, toResponse } from "./_lib/receipt-parser";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const origin = req.headers.origin;
  for (const [name, value] of Object.entries(corsHeaders(origin))) res.setHeader(name, value);

  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") {
    return res.status(405).json({ success: false, error: "Use POST.", errorType: "BAD_REQUEST" });
  }
  // Browsers on other sites can still send "simple" POSTs; don't spend quota on them.
  if (origin && !isOriginAllowed(origin)) {
    return res.status(403).json({ success: false, error: "Origin not allowed.", errorType: "BAD_REQUEST" });
  }

  const limit = checkRateLimit(clientIp(req.headers, req.socket?.remoteAddress));
  if (!limit.allowed) {
    res.setHeader("Retry-After", String(limit.retryAfterSec));
    return res.status(429).json(RATE_LIMITED_RESPONSE);
  }

  const body = typeof req.body === "string" ? safeJson(req.body) : req.body;
  const result = await parseReceipt(body?.image, body?.mimeType);
  return res.status(result.success ? 200 : ERROR_STATUS[result.errorType]).json(toResponse(result));
}

function safeJson(text: string) {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}
