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

export type ParseResponse =
  | { success: true; data: ParsedReceipt; model: string }
  | { success: false; error: string; errorType: ParseErrorType };

// Vercel caps request bodies at 4.5 MB; base64 adds a third, so keep raw images under 3 MB.
// Cheapest models that read receipts well, tried in order. Override with GEMINI_MODELS.
// - gemma-4-26b-a4b-it: free-only (no paid tier, so it never bills), highest free quota, 4B active params.
//   It is often busy (503) and fails fast, so we fall through to:
// - gemini-3.5-flash-lite: free tier, fast and reliable.
// - gemini-3.1-flash-lite: free tier, older and cheaper Lite as a last resort.
const DEFAULT_MODELS = ["gemma-4-26b-a4b-it", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];

export const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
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

Items: every distinct item with its unit price and quantity (quantity 1 if not shown).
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

export function normalizeReceipt(raw: unknown): ParsedReceipt | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Record<string, unknown>;
  if (!Array.isArray(data.items)) return null;

  const items: ParsedReceipt["items"] = [];
  for (const entry of data.items) {
    if (!entry || typeof entry !== "object") continue;
    const item = entry as Record<string, unknown>;
    const name = typeof item.itemName === "string" ? item.itemName.trim() : "";
    const price = toNumber(item.itemPrice);
    if (!name || price === undefined) continue;
    const qty = toNumber(item.quantity);
    items.push({ itemName: name, itemPrice: price, quantity: qty && qty > 0 ? qty : 1 });
  }

  const subtotal = items.reduce((sum, i) => sum + i.itemPrice * i.quantity, 0);
  const total = toNumber(data.total) ?? subtotal;

  let tax: string | undefined;
  if (typeof data.tax === "string" && data.tax.trim()) {
    const pct = toNumber(data.tax);
    if (pct !== undefined && pct > 0) tax = `${+pct.toFixed(2)}%`;
  } else if (typeof data.tax === "number" && data.tax > 0) {
    tax = `${+data.tax.toFixed(2)}%`;
  }

  const serviceNum = toNumber(data.service);
  const service = serviceNum && serviceNum > 0 ? serviceNum : undefined;

  return { items, total, tax, service };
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

// Errors worth trying the next model for: rate limits, unknown model, server trouble.
function shouldTryNextModel(error: unknown): boolean {
  if (error instanceof ApiError) {
    return error.status === 429 || error.status === 404 || error.status >= 500;
  }
  return true;
}

export async function parseReceipt(image: unknown, mimeType: unknown): Promise<ParseResponse> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      success: false,
      error: "The server has no GEMINI_API_KEY set.",
      errorType: "CONFIG_ERROR",
    };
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

  const ai = new GoogleGenAI({ apiKey, httpOptions: { timeout: 20_000 } });
  let lastError: unknown;
  let rateLimited = false;

  for (const model of getModels()) {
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

      const receipt = normalizeReceipt(parseJson(response.text ?? ""));
      if (!receipt) throw new Error("The AI reply was not in the expected shape.");
      if (receipt.items.length === 0) {
        return {
          success: false,
          error: "We couldn't find any items. Try a clearer, closer photo of the receipt.",
          errorType: "INVALID_RECEIPT",
        };
      }
      return { success: true, data: receipt, model };
    } catch (error) {
      lastError = error;
      if (error instanceof ApiError && error.status === 429) rateLimited = true;
      console.error(`[parse-receipt] ${model} failed:`, error instanceof Error ? error.message : error);
      if (!shouldTryNextModel(error)) break;
    }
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
    return {
      success: false,
      error: "The server's AI key was rejected. Check GEMINI_API_KEY.",
      errorType: "CONFIG_ERROR",
    };
  }
  return {
    success: false,
    error: "We couldn't read this receipt right now. Please try again.",
    errorType: "API_ERROR",
  };
}
