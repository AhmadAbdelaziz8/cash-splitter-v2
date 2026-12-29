import { ApiError, GoogleGenAI } from "@google/genai";

export interface ParsedReceipt {
  items: Array<{ itemName: string; itemPrice: number; quantity: number }>;
  total: number;
  tax?: string;
  service?: number;
}

export type ParseErrorType =
  | "CONFIG_ERROR"
  | "BAD_REQUEST"
  | "RATE_LIMITED"
  | "API_ERROR"
  | "INVALID_RECEIPT";

type ParseFailure = { success: false; error: string; errorType: ParseErrorType };

/** What the HTTP endpoint returns. */
export type ParseResponse = { success: true; data: ParsedReceipt } | ParseFailure;

/** What parseReceipt returns: the response plus the model that answered, for server logs only. */
export type ParseResult = { success: true; data: ParsedReceipt; model: string } | ParseFailure;

/** Drops server-only fields (the model name) before a result goes over HTTP. */
export function toResponse(result: ParseResult): ParseResponse {
  return result.success ? { success: true, data: result.data } : result;
}

// Vercel caps request bodies at 4.5 MB; base64 adds a third, so keep raw images under 3 MB.
// Cheapest models that read receipts well, tried in order. Override with GEMINI_MODELS.
// - gemma-4-26b-a4b-it: free-only (no paid tier, so it never bills), highest free quota, 4B active params.
//   It is often busy (503) and fails fast, so we fall through to:
// - gemini-3.5-flash-lite: free tier, fast and reliable.
// - gemini-3.1-flash-lite: free tier, older and cheaper Lite as a last resort.
const DEFAULT_MODELS = ["gemma-4-26b-a4b-it", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];

export const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const MODEL_TIMEOUT_MS = 12_000;

// Caps on what the AI may hand back, since a receipt's text can try to steer the model.
const MAX_ITEMS = 100;
const MAX_NAME_LENGTH = 80;
const MAX_QUANTITY = 99;
const MAX_TAX_PERCENT = 100;
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic"];

const RECEIPT_SCHEMA = {
  type: "object",
  properties: {
    items: {
      type: "array",
      items: {
        type: "object",
        properties: {
          itemName: { type: "string" },
          itemPrice: { type: "number", description: "Price of ONE unit." },
          quantity: { type: ["number", "null"] },
        },
        required: ["itemName", "itemPrice"],
      },
    },
    total: { type: "number" },
    tax: {
      type: ["string", "null"],
      description: 'Tax as a percentage string such as "14%", or null if none is shown.',
    },
    service: {
      type: ["number", "null"],
      description: "Service, delivery or tip charges as one fixed amount, or null.",
    },
  },
  required: ["items", "total"],
};

const PROMPT = `Read this receipt and return its line items as JSON.

Items: every distinct item with its unit price and quantity (quantity 1 if not shown). A line such as "2 x Coffee 9.00" usually shows the line total, so the unit price is 4.50. Check that unit price x quantity over all items adds up to the subtotal.
Tax: only if the receipt shows it. Return it as a percentage string ("14%"). If only an amount is shown, convert it: tax / subtotal x 100. If there is no tax, return null.
Service: add up service charges, delivery fees, tips and gratuity into one fixed amount. If it is shown as a percentage, convert it to an amount. If there is none, return null.
Total: the final total printed on the receipt.
If the image is not a receipt, return an empty items array and total 0.`;

function getModels(): string[] {
  const fromEnv = process.env.GEMINI_MODELS?.split(",").map((m) => m.trim()).filter(Boolean);
  return fromEnv?.length ? fromEnv : DEFAULT_MODELS;
}

function toNumber(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const n = parseFloat(value.replace(/[^\d.-]/g, ""));
    if (Number.isFinite(n)) return n;
  }
  return undefined;
}

/**
 * Models sometimes return the line total ("2 x Coffee 9.00") as the price of one unit. The printed
 * total tells the two apart: when only the line-total reading adds up to it, split each line by its
 * quantity. Otherwise the items are returned as they came.
 */
function toUnitPrices(
  items: ParsedReceipt["items"],
  total: number,
  taxPercent: number,
  service: number,
): ParsedReceipt["items"] {
  const addsUp = (subtotal: number) =>
    Math.abs(subtotal * (1 + taxPercent / 100) + service - total) <= Math.max(0.05, total * 0.005);
  const asUnits = items.reduce((sum, i) => sum + i.itemPrice * i.quantity, 0);
  const asLines = items.reduce((sum, i) => sum + i.itemPrice, 0);
  if (addsUp(asUnits) || !addsUp(asLines)) return items;
  // Four decimals keep price x quantity exact to the cent for lines like 10.00 / 3.
  return items.map((i) => ({ ...i, itemPrice: +(i.itemPrice / i.quantity).toFixed(4) }));
}

export function normalizeReceipt(raw: unknown): ParsedReceipt | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Record<string, unknown>;
  if (!Array.isArray(data.items)) return null;

  const items: ParsedReceipt["items"] = [];
  for (const entry of data.items) {
    if (items.length >= MAX_ITEMS) break;
    if (!entry || typeof entry !== "object") continue;
    const item = entry as Record<string, unknown>;
    const name = typeof item.itemName === "string" ? item.itemName.trim().slice(0, MAX_NAME_LENGTH).trim() : "";
    const price = toNumber(item.itemPrice);
    if (!name || price === undefined || price < 0) continue;
    const qty = Math.round(toNumber(item.quantity) ?? 1);
    items.push({ itemName: name, itemPrice: price, quantity: Math.min(Math.max(qty, 1), MAX_QUANTITY) });
  }

  const subtotal = items.reduce((sum, i) => sum + i.itemPrice * i.quantity, 0);
  const rawTotal = toNumber(data.total);
  const total = rawTotal !== undefined && rawTotal >= 0 ? rawTotal : subtotal;

  const rawPct = typeof data.tax === "string" || typeof data.tax === "number" ? toNumber(data.tax) : undefined;
  const pct = rawPct !== undefined && rawPct > 0 ? +Math.min(rawPct, MAX_TAX_PERCENT).toFixed(2) : 0;
  const tax = pct > 0 ? `${pct}%` : undefined;

  const serviceNum = toNumber(data.service);
  const service = serviceNum && serviceNum > 0 ? serviceNum : undefined;

  return { items: toUnitPrices(items, total, pct, service ?? 0), total, tax, service };
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("The AI reply had no JSON in it.");
    return JSON.parse(match[0]);
  }
}

// The SDK aborts the request when httpOptions.timeout runs out.
function isTimeout(error: unknown): boolean {
  return error instanceof Error && (error.name === "AbortError" || error.name === "TimeoutError");
}

// Errors worth trying the next model for: rate limits, unknown model, server trouble, timeouts.
// Anything else (bad key, bad request) would fail the same way on every model.
function shouldTryNextModel(error: unknown): boolean {
  if (error instanceof ApiError) {
    return error.status === 429 || error.status === 404 || error.status >= 500;
  }
  return isTimeout(error);
}

const SERVICE_UNAVAILABLE: ParseFailure = {
  success: false,
  error: "The receipt service is unavailable right now.",
  errorType: "CONFIG_ERROR",
};

const UNREADABLE: ParseFailure = {
  success: false,
  error: "We couldn't read this receipt right now. Please try again.",
  errorType: "API_ERROR",
};

export async function parseReceipt(image: unknown, mimeType: unknown): Promise<ParseResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("[parse-receipt] GEMINI_API_KEY is not set.");
    return SERVICE_UNAVAILABLE;
  }

  if (typeof image !== "string" || image.length === 0) {
    return { success: false, error: "No image was sent.", errorType: "BAD_REQUEST" };
  }
  const base64 = image.startsWith("data:") ? image.slice(image.indexOf(",") + 1) : image;
  const mime = typeof mimeType === "string" && ALLOWED_MIME_TYPES.includes(mimeType)
    ? mimeType
    : "image/jpeg";
  if (Math.floor((base64.length * 3) / 4) > MAX_IMAGE_BYTES) {
    return { success: false, error: "That photo is too large. Try again with a smaller one.", errorType: "BAD_REQUEST" };
  }

  const ai = new GoogleGenAI({ apiKey, httpOptions: { timeout: MODEL_TIMEOUT_MS } });
  let lastError: unknown;
  let rateLimited = false;

  for (const model of getModels()) {
    let text: string;
    try {
      const response = await ai.models.generateContent({
        model,
        contents: [
          {
            role: "user",
            parts: [{ inlineData: { data: base64, mimeType: mime } }, { text: PROMPT }],
          },
        ],
        config: {
          responseMimeType: "application/json",
          responseJsonSchema: RECEIPT_SCHEMA,
          temperature: 0,
        },
      });
      text = response.text ?? "";
    } catch (error) {
      lastError = error;
      if (error instanceof ApiError && error.status === 429) rateLimited = true;
      console.error(`[parse-receipt] ${model} failed:`, error instanceof Error ? error.message : error);
      if (shouldTryNextModel(error)) continue;
      break;
    }

    // The model answered, so another model is unlikely to do better; stop here.
    let receipt: ParsedReceipt | null;
    try {
      receipt = normalizeReceipt(parseJson(text));
    } catch {
      receipt = null;
    }
    if (!receipt) {
      console.error(`[parse-receipt] ${model} replied with unusable JSON.`);
      return UNREADABLE;
    }
    if (receipt.items.length === 0) {
      return {
        success: false,
        error: "We couldn't find any items. Try a clearer, closer photo of the receipt.",
        errorType: "INVALID_RECEIPT",
      };
    }
    return { success: true, data: receipt, model };
  }

  if (rateLimited) {
    return {
      success: false,
      error: "The free AI limit was reached. Please wait a minute and try again.",
      errorType: "RATE_LIMITED",
    };
  }
  const keyRejected =
    lastError instanceof ApiError &&
    (lastError.status === 401 || lastError.status === 403 || /api key/i.test(lastError.message));
  if (keyRejected) {
    console.error("[parse-receipt] Gemini rejected GEMINI_API_KEY.");
    return SERVICE_UNAVAILABLE;
  }
  return UNREADABLE;
}
