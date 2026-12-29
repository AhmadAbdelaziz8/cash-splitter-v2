import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeReceipt, parseReceipt } from "./receipt-parser";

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

test("rejects data without an items array", () => {
  assert.equal(normalizeReceipt({ total: 5 }), null);
  assert.equal(normalizeReceipt("nope"), null);
});

test("reports a config error when no API key is set", async () => {
  const saved = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  const result = await parseReceipt("abc", "image/jpeg");
  if (saved !== undefined) process.env.GEMINI_API_KEY = saved;
  assert.equal(result.success, false);
  assert.equal(!result.success && result.errorType, "CONFIG_ERROR");
});

test("rejects oversized images before calling the AI", async () => {
  const saved = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = "test-key";
  const result = await parseReceipt("A".repeat(5 * 1024 * 1024), "image/jpeg");
  if (saved === undefined) delete process.env.GEMINI_API_KEY;
  else process.env.GEMINI_API_KEY = saved;
  assert.equal(!result.success && result.errorType, "BAD_REQUEST");
});
