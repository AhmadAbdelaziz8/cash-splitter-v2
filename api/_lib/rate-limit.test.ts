import { test } from "node:test";
import assert from "node:assert/strict";
import { createRateLimiter } from "./rate-limit";

const START = Date.UTC(2026, 0, 1, 12);
const MINUTE = 60_000;

test("allows a few requests a minute per IP, then slides", () => {
  const check = createRateLimiter({ perMinute: 2, perDay: 10, dailyCap: 100 });
  assert.equal(check("1.1.1.1", START).allowed, true);
  assert.equal(check("1.1.1.1", START + 1000).allowed, true);
  const blocked = check("1.1.1.1", START + 2000);
  assert.deepEqual(blocked, { allowed: false, retryAfterSec: 58 });
  assert.equal(check("2.2.2.2", START + 2000).allowed, true, "other IPs are unaffected");
  assert.equal(check("1.1.1.1", START + MINUTE + 1).allowed, true, "the oldest hit left the window");
});

test("caps each IP per day", () => {
  const check = createRateLimiter({ perMinute: 100, perDay: 3, dailyCap: 100 });
  for (let i = 0; i < 3; i++) assert.equal(check("1.1.1.1", START + i * MINUTE).allowed, true);
  assert.equal(check("1.1.1.1", START + 10 * MINUTE).allowed, false);
  assert.equal(check("1.1.1.1", START + 24 * 60 * MINUTE + 1).allowed, true);
});

test("caps all clients together per UTC day", () => {
  const check = createRateLimiter({ dailyCap: 2 });
  assert.equal(check("1.1.1.1", START).allowed, true);
  assert.equal(check("2.2.2.2", START).allowed, true);
  assert.equal(check("3.3.3.3", START).allowed, false);
  const nextDay = Date.UTC(2026, 0, 2);
  assert.equal(check("3.3.3.3", nextDay).allowed, true);
});

test("reads the daily cap from DAILY_REQUEST_CAP", () => {
  const saved = process.env.DAILY_REQUEST_CAP;
  process.env.DAILY_REQUEST_CAP = "1";
  try {
    const check = createRateLimiter();
    assert.equal(check("1.1.1.1", START).allowed, true);
    assert.equal(check("2.2.2.2", START).allowed, false);
  } finally {
    if (saved === undefined) delete process.env.DAILY_REQUEST_CAP;
    else process.env.DAILY_REQUEST_CAP = saved;
  }
});
