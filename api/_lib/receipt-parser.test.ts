import { afterEach, beforeEach, mock, test } from "node:test";
import assert from "node:assert/strict";
import { normalizeReceipt, parseReceipt, toResponse } from "./receipt-parser";

const savedEnv = { key: process.env.GEMINI_API_KEY, models: process.env.GEMINI_MODELS };

beforeEach(() => {
  process.env.GEMINI_API_KEY = "test-key";
  process.env.GEMINI_MODELS = "m1,m2,m3";
  mock.method(console, "error", () => {});
});

afterEach(() => {
  mock.restoreAll();
  for (const [name, value] of [["GEMINI_API_KEY", savedEnv.key], ["GEMINI_MODELS", savedEnv.models]] as const) {
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
});

test("normalizes prices, quantities, tax and service", () => {
  const result = normalizeReceipt({
    items: [
      { itemName: " Burger ", itemPrice: "10.99", quantity: null },
      { itemName: "Fries", itemPrice: 3.5, quantity: 2 },
      { itemName: "", itemPrice: 1 },
      { itemName: "Bad price", itemPrice: "n/a" },
    ],
    total: "$22.04",
    tax: "14 %",
    service: 0,
  });
  assert.deepEqual(result, {
    items: [
      { itemName: "Burger", itemPrice: 10.99, quantity: 1 },
      { itemName: "Fries", itemPrice: 3.5, quantity: 2 },
    ],
    total: 22.04,
    tax: "14%",
    service: undefined,
  });
});

test("falls back to the item subtotal when total is missing", () => {
  const result = normalizeReceipt({ items: [{ itemName: "Tea", itemPrice: 2, quantity: 3 }] });
  assert.equal(result?.total, 6);
  assert.equal(result?.tax, undefined);
});

test("turns line totals into unit prices when only that matches the printed total", () => {
  const items = [
    { itemName: "Cappuccino", itemPrice: 9, quantity: 2 },
    { itemName: "Club Sandwich", itemPrice: 8.5, quantity: 1 },
    { itemName: "Caesar Salad", itemPrice: 7.25, quantity: 1 },
    { itemName: "Water", itemPrice: 4.5, quantity: 3 },
  ];
  const result = normalizeReceipt({ items, total: 36.35, tax: "14%", service: 3 });
  assert.deepEqual(result?.items.map((i) => i.itemPrice), [4.5, 8.5, 7.25, 1.5]);
});

test("keeps unit prices that already match, and prices no reading explains", () => {
  const items = [{ itemName: "Tea", itemPrice: 2, quantity: 3 }];
  assert.equal(normalizeReceipt({ items, total: 6 })?.items[0].itemPrice, 2);
  assert.equal(normalizeReceipt({ items, total: 50 })?.items[0].itemPrice, 2);
});

test("rejects data without an items array", () => {
  assert.equal(normalizeReceipt({ total: 5 }), null);
  assert.equal(normalizeReceipt("nope"), null);
});

test("bounds what the AI can hand back", () => {
  const result = normalizeReceipt({
    items: [
      { itemName: "x".repeat(200), itemPrice: 1, quantity: 1e9 },
      { itemName: "Refund", itemPrice: -5, quantity: 1 },
      { itemName: "Infinite", itemPrice: Infinity },
      { itemName: "Half", itemPrice: 2, quantity: 2.6 },
      { itemName: "Zero qty", itemPrice: 2, quantity: -3 },
      ...Array.from({ length: 150 }, (_, i) => ({ itemName: `Item ${i}`, itemPrice: 1 })),
    ],
    total: 10,
    tax: "250%",
    service: -4,
  });
  assert.ok(result);
  assert.equal(result.items.length, 100);
  assert.deepEqual(result.items.slice(0, 3), [
    { itemName: "x".repeat(80), itemPrice: 1, quantity: 99 },
    { itemName: "Half", itemPrice: 2, quantity: 3 },
    { itemName: "Zero qty", itemPrice: 2, quantity: 1 },
  ]);
  assert.equal(result.tax, "100%");
  assert.equal(result.service, undefined);
});

test("toResponse keeps the model name out of the HTTP body", () => {
  const data = { items: [], total: 0 };
  assert.deepEqual(toResponse({ success: true, data, model: "secret-model" }), { success: true, data });
});

test("reports a generic config error when no API key is set", async () => {
  delete process.env.GEMINI_API_KEY;
  const result = await parseReceipt("abc", "image/jpeg");
  assert.deepEqual(result, {
    success: false,
    error: "The receipt service is unavailable right now.",
    errorType: "CONFIG_ERROR",
  });
});

test("rejects oversized images before calling the AI", async () => {
  const result = await parseReceipt("A".repeat(5 * 1024 * 1024), "image/jpeg");
  assert.equal(!result.success && result.errorType, "BAD_REQUEST");
});

// Model fallback, with Gemini's HTTP API faked through global fetch.
const RECEIPT_JSON = JSON.stringify({ items: [{ itemName: "Tea", itemPrice: 2, quantity: 1 }], total: 2 });

function geminiReply(text: string): Response {
  const body = { candidates: [{ content: { role: "model", parts: [{ text }] } }] };
  return new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } });
}

function geminiError(status: number, message = "error"): Response {
  return new Response(JSON.stringify({ error: { code: status, message } }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

/** Fakes fetch with one reply per call and returns the models that were asked, in order. */
function fakeGemini(...replies: Array<() => Response>): string[] {
  const models: string[] = [];
  mock.method(globalThis, "fetch", async (input: RequestInfo | URL) => {
    const url = input instanceof Request ? input.url : String(input);
    models.push(url.match(/models\/([^:]+):/)?.[1] ?? "?");
    const reply = replies.shift();
    if (!reply) throw new Error("unexpected extra call");
    return reply();
  });
  return models;
}

test("tries the next model when one is busy", async () => {
  const models = fakeGemini(() => geminiError(503), () => geminiReply(RECEIPT_JSON));
  const result = await parseReceipt("abc", "image/jpeg");
  assert.deepEqual(models, ["m1", "m2"]);
  assert.equal(result.success && result.model, "m2");
});

test("tries the next model after a timeout", async () => {
  const models = fakeGemini(() => {
    throw new DOMException("This operation was aborted", "AbortError");
  }, () => geminiReply(RECEIPT_JSON));
  const result = await parseReceipt("abc", "image/jpeg");
  assert.deepEqual(models, ["m1", "m2"]);
  assert.equal(result.success, true);
});

test("stops at the first model when its reply is unusable", async () => {
  const models = fakeGemini(() => geminiReply("not json at all"));
  const result = await parseReceipt("abc", "image/jpeg");
  assert.deepEqual(models, ["m1"]);
  assert.equal(!result.success && result.errorType, "API_ERROR");
});

test("stops at the first model on a bad request", async () => {
  const models = fakeGemini(() => geminiError(400));
  const result = await parseReceipt("abc", "image/jpeg");
  assert.deepEqual(models, ["m1"]);
  assert.equal(!result.success && result.errorType, "API_ERROR");
});

test("hides why the key was rejected", async () => {
  fakeGemini(() => geminiError(403, "API key not valid"));
  const result = await parseReceipt("abc", "image/jpeg");
  assert.deepEqual(result, {
    success: false,
    error: "The receipt service is unavailable right now.",
    errorType: "CONFIG_ERROR",
  });
});

test("reports a rate limit when every model is out of quota", async () => {
  const models = fakeGemini(() => geminiError(429), () => geminiError(429), () => geminiError(429));
  const result = await parseReceipt("abc", "image/jpeg");
  assert.equal(models.length, 3);
  assert.equal(!result.success && result.errorType, "RATE_LIMITED");
});
