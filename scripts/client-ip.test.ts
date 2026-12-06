import assert from "node:assert/strict";
import test from "node:test";
import { clientIpFromHeaders } from "../src/lib/client-ip";

test("client IP is the last forwarded hop, never a caller-supplied one", () => {
  const headers = new Headers({
    "x-forwarded-for": "1.2.3.4, 9.9.9.9, 203.0.113.7",
  });
  assert.equal(clientIpFromHeaders(headers), "203.0.113.7");
});

test("a spoofed leading hop cannot change the identity used for rate limits", () => {
  const real = "203.0.113.7";
  const one = new Headers({ "x-forwarded-for": `10.0.0.1, ${real}` });
  const two = new Headers({ "x-forwarded-for": `10.0.0.2, ${real}` });
  assert.equal(clientIpFromHeaders(one), clientIpFromHeaders(two));
});

test("a single forwarded hop is used as is", () => {
  const headers = new Headers({ "x-forwarded-for": " 198.51.100.4 " });
  assert.equal(clientIpFromHeaders(headers), "198.51.100.4");
});

test("empty forwarded entries are ignored", () => {
  const headers = new Headers({ "x-forwarded-for": "198.51.100.4, ,  " });
  assert.equal(clientIpFromHeaders(headers), "198.51.100.4");
});

test("falls back to x-real-ip, then to unknown", () => {
  assert.equal(
    clientIpFromHeaders(new Headers({ "x-real-ip": "192.0.2.10" })),
    "192.0.2.10",
  );
  assert.equal(clientIpFromHeaders(new Headers()), "unknown");
});
