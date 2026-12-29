// Local stand-in for the Vercel function: `npm run dev` serves POST /api/parse-receipt on port 3000.
import { createServer } from "node:http";
import { existsSync } from "node:fs";
import { parseReceipt, type ParseErrorType } from "../api/_lib/receipt-parser";

if (existsSync(".env")) process.loadEnvFile(".env");

const PORT = Number(process.env.PORT ?? 3000);
const STATUS: Record<ParseErrorType, number> = {
  BAD_REQUEST: 400,
  INVALID_RECEIPT: 422,
  RATE_LIMITED: 429,
  CONFIG_ERROR: 500,
  API_ERROR: 502,
};

createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  const send = (status: number, body: unknown) => {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(body));
  };

  if (req.method === "OPTIONS") return void res.writeHead(204).end();
  if (req.url !== "/api/parse-receipt") return send(404, { success: false, error: "Not found." });
  if (req.method !== "POST") return send(405, { success: false, error: "Use POST." });

  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  let body: { image?: unknown; mimeType?: unknown } | undefined;
  try {
    body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return send(400, { success: false, error: "Body must be JSON.", errorType: "BAD_REQUEST" });
  }

  const started = Date.now();
  const result = await parseReceipt(body?.image, body?.mimeType);
  console.log(
    `POST /api/parse-receipt -> ${result.success ? `ok (${result.model}, ${result.data.items.length} items)` : result.errorType} in ${Date.now() - started} ms`,
  );
  send(result.success ? 200 : STATUS[result.errorType], result);
}).listen(PORT, "0.0.0.0", () => {
  console.log(`Receipt API running on http://localhost:${PORT}/api/parse-receipt`);
  if (!process.env.GEMINI_API_KEY) console.warn("Warning: GEMINI_API_KEY is not set. Add it to .env.");
});
