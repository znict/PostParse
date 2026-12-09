import assert from "node:assert/strict";
import test from "node:test";

process.env.AUTH_SECRET = "test-secret-for-mobile-token";

test("a token issued for a user without a name verifies", async () => {
  const { createMobileToken, verifyMobileToken } = await import(
    "../src/lib/mobile-token"
  );

  const { token } = await createMobileToken({
    id: "user-no-name",
    email: "member@example.com",
    name: null,
  });

  const claims = await verifyMobileToken(token);
  assert.equal(claims?.userId, "user-no-name");
  assert.equal(claims?.email, "member@example.com");
  assert.equal(claims?.name, null);
});

test("a token issued for a named user keeps the name", async () => {
  const { createMobileToken, verifyMobileToken } = await import(
    "../src/lib/mobile-token"
  );

  const { token } = await createMobileToken({
    id: "user-named",
    email: "member@example.com",
    name: "Test Member",
  });

  const claims = await verifyMobileToken(token);
  assert.equal(claims?.name, "Test Member");
});

test("a token signed with a different secret is rejected", async () => {
  const { verifyMobileToken } = await import("../src/lib/mobile-token");

  process.env.AUTH_SECRET = "test-secret-for-mobile-token";
  const { token } = await (
    await import("../src/lib/mobile-token")
  ).createMobileToken({
    id: "user-tampered",
    email: "member@example.com",
    name: null,
  });

  process.env.AUTH_SECRET = "some-other-secret";
  assert.equal(await verifyMobileToken(token), null);
  process.env.AUTH_SECRET = "test-secret-for-mobile-token";
});
