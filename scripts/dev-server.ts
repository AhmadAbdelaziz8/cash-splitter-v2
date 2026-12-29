// Local stand-in for the Vercel function: `npm run dev` serves POST /api/parse-receipt on port 3000.
import { createServer, type IncomingMessage } from "node:http";
import { existsSync } from "node:fs";
import { clientIp, corsHeaders, ERROR_STATUS, isOriginAllowed } from "../api/_lib/http";
import { checkRateLimit, RATE_LIMITED_RESPONSE } from "../api/_lib/rate-limit";
import { parseReceipt, toResponse } from "../api/_lib/receipt-parser";

if (existsSync(".env")) process.loadEnvFile(".env");

const PORT = Number(process.env.PORT ?? 3000);
// 0.0.0.0 lets a phone on the same Wi-Fi reach the server; set HOST=127.0.0.1 to keep it local.
const HOST = process.env.HOST ?? "0.0.0.0";
// Same cap as Vercel's request body limit.
const MAX_BODY_BYTES = 4.5 * 1024 * 1024;

/**
 * Reads the body, or resolves null as soon as it grows past MAX_BODY_BYTES. Uses events rather than
 * `for await`, because breaking out of that loop destroys the socket before a 413 can be sent.
 */
function readBody(req: IncomingMessage): Promise<string | null> {
  if (Number(req.headers["content-length"]) > MAX_BODY_BYTES) return Promise.resolve(null);
  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    let size = 0;
    const onData = (chunk: Buffer) => {
      size += chunk.length;
      if (size <= MAX_BODY_BYTES) return void chunks.push(chunk);
      req.off("data", onData).pause();
      resolve(null);
    };
    req.on("data", onData);
    req.once("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.once("error", () => resolve(null)); // client went away; the reply is simply dropped
  });
}

createServer(async (req, res) => {
  const origin = req.headers.origin;
  const send = (status: number, body: unknown, headers: Record<string, string> = {}) => {
    res.writeHead(status, { ...corsHeaders(origin), "Content-Type": "application/json", ...headers });
    res.end(JSON.stringify(body));
  };

  if (req.method === "OPTIONS") return void res.writeHead(204, corsHeaders(origin)).end();
  if (req.url !== "/api/parse-receipt") return send(404, { success: false, error: "Not found." });
  if (req.method !== "POST") return send(405, { success: false, error: "Use POST." });
  if (origin && !isOriginAllowed(origin)) {
    return send(403, { success: false, error: "Origin not allowed.", errorType: "BAD_REQUEST" });
  }

  const limit = checkRateLimit(clientIp(req.headers, req.socket.remoteAddress));
  if (!limit.allowed) {
    console.log(`POST /api/parse-receipt -> RATE_LIMITED`);
    return send(429, RATE_LIMITED_RESPONSE, { "Retry-After": String(limit.retryAfterSec) });
  }

  const text = await readBody(req);
  if (text === null) {
    send(413, { success: false, error: "That photo is too large.", errorType: "BAD_REQUEST" }, { Connection: "close" });
    res.once("finish", () => req.destroy());
    return;
  }
  let body: { image?: unknown; mimeType?: unknown } | undefined;
  try {
    body = JSON.parse(text);
  } catch {
    return send(400, { success: false, error: "Body must be JSON.", errorType: "BAD_REQUEST" });
  }

  const started = Date.now();
  const result = await parseReceipt(body?.image, body?.mimeType);
  console.log(
    `POST /api/parse-receipt -> ${result.success ? `ok (${result.model}, ${result.data.items.length} items)` : result.errorType} in ${Date.now() - started} ms`,
  );
  send(result.success ? 200 : ERROR_STATUS[result.errorType], toResponse(result));
}).listen(PORT, HOST, () => {
  console.log(`Receipt API running on http://${HOST === "0.0.0.0" ? "localhost" : HOST}:${PORT}/api/parse-receipt`);
  if (!process.env.GEMINI_API_KEY) console.warn("Warning: GEMINI_API_KEY is not set. Add it to .env.");
});
