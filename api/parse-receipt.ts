import type { VercelRequest, VercelResponse } from "@vercel/node";
import { parseReceipt, type ParseErrorType } from "./_lib/receipt-parser";

const STATUS: Record<ParseErrorType, number> = {
  BAD_REQUEST: 400,
  INVALID_RECEIPT: 422,
  RATE_LIMITED: 429,
  CONFIG_ERROR: 500,
  API_ERROR: 502,
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") {
    return res.status(405).json({ success: false, error: "Use POST.", errorType: "BAD_REQUEST" });
  }

  const body = typeof req.body === "string" ? safeJson(req.body) : req.body;
  const result = await parseReceipt(body?.image, body?.mimeType);
  return res.status(result.success ? 200 : STATUS[result.errorType]).json(result);
}

function safeJson(text: string) {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}
