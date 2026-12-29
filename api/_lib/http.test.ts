import { test } from "node:test";
import assert from "node:assert/strict";
import { clientIp, corsHeaders, isOriginAllowed } from "./http";

function withOrigins(value: string | undefined, fn: () => void) {
  const saved = process.env.ALLOWED_ORIGINS;
  if (value === undefined) delete process.env.ALLOWED_ORIGINS;
  else process.env.ALLOWED_ORIGINS = value;
  try {
    fn();
  } finally {
    if (saved === undefined) delete process.env.ALLOWED_ORIGINS;
    else process.env.ALLOWED_ORIGINS = saved;
  }
}

test("allows only local dev origins by default", () => {
  withOrigins(undefined, () => {
    assert.equal(isOriginAllowed("http://localhost:8081"), true);
    assert.equal(isOriginAllowed("http://127.0.0.1:19006"), true);
    assert.equal(isOriginAllowed("http://localhost.evil.com:8081"), false);
    assert.equal(isOriginAllowed("https://evil.com"), false);
  });
});

test("uses ALLOWED_ORIGINS when set", () => {
  withOrigins("https://split.example.com, http://localhost:*", () => {
    assert.equal(isOriginAllowed("https://split.example.com"), true);
    assert.equal(isOriginAllowed("http://localhost:3001"), true);
    assert.equal(isOriginAllowed("http://127.0.0.1:3001"), false);
  });
});

test("echoes the origin only when it is allowed", () => {
  withOrigins(undefined, () => {
    assert.equal(corsHeaders("http://localhost:8081")["Access-Control-Allow-Origin"], "http://localhost:8081");
    assert.equal(corsHeaders("https://evil.com")["Access-Control-Allow-Origin"], undefined);
    assert.equal(corsHeaders(undefined).Vary, "Origin");
  });
});

test("takes the client IP from proxy headers first", () => {
  assert.equal(clientIp({ "x-real-ip": "9.9.9.9", "x-forwarded-for": "1.1.1.1" }), "9.9.9.9");
  assert.equal(clientIp({ "x-forwarded-for": "1.1.1.1, 10.0.0.1" }), "1.1.1.1");
  assert.equal(clientIp({}, "127.0.0.1"), "127.0.0.1");
});
