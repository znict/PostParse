import assert from "node:assert/strict";
import { createServer, type IncomingMessage } from "node:http";
import type { AddressInfo } from "node:net";
import test from "node:test";
import {
  deleteRevenueCatSubscriber,
  RevenueCatConfigError,
  RevenueCatRequestError,
} from "../src/lib/revenuecat";

type Seen = { method: string; url: string; authorization: string | undefined };

async function mockServer(status: number) {
  const seen: Seen[] = [];
  const server = createServer((request: IncomingMessage, response) => {
    seen.push({
      method: request.method ?? "",
      url: request.url ?? "",
      authorization: request.headers.authorization,
    });
    response.writeHead(status);
    response.end("{}");
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  return {
    baseUrl: `http://127.0.0.1:${port}`,
    seen,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

async function withEnv(
  values: { secret?: string; baseUrl?: string },
  run: () => Promise<void>,
) {
  const previous = {
    secret: process.env.REVENUECAT_SECRET_KEY,
    baseUrl: process.env.REVENUECAT_BASE_URL,
  };
  if (values.secret === undefined) delete process.env.REVENUECAT_SECRET_KEY;
  else process.env.REVENUECAT_SECRET_KEY = values.secret;
  if (values.baseUrl === undefined) delete process.env.REVENUECAT_BASE_URL;
  else process.env.REVENUECAT_BASE_URL = values.baseUrl;
  try {
    await run();
  } finally {
    if (previous.secret === undefined) delete process.env.REVENUECAT_SECRET_KEY;
    else process.env.REVENUECAT_SECRET_KEY = previous.secret;
    if (previous.baseUrl === undefined) delete process.env.REVENUECAT_BASE_URL;
    else process.env.REVENUECAT_BASE_URL = previous.baseUrl;
  }
}

test("deletes the subscriber record with the secret key", async () => {
  const mock = await mockServer(200);
  try {
    await withEnv({ secret: "sk_test", baseUrl: `${mock.baseUrl}/` }, async () => {
      await deleteRevenueCatSubscriber("app user/1");
    });
    assert.equal(mock.seen.length, 1);
    assert.equal(mock.seen[0].method, "DELETE");
    assert.equal(mock.seen[0].url, "/v1/subscribers/app%20user%2F1");
    assert.equal(mock.seen[0].authorization, "Bearer sk_test");
  } finally {
    await mock.close();
  }
});

test("a 404 means the record is already gone and counts as success", async () => {
  const mock = await mockServer(404);
  try {
    await withEnv({ secret: "sk_test", baseUrl: mock.baseUrl }, async () => {
      await deleteRevenueCatSubscriber("user-1");
    });
    assert.equal(mock.seen.length, 1);
  } finally {
    await mock.close();
  }
});

test("a failed deletion surfaces as a request error", async () => {
  const mock = await mockServer(500);
  try {
    await withEnv({ secret: "sk_test", baseUrl: mock.baseUrl }, async () => {
      await assert.rejects(
        deleteRevenueCatSubscriber("user-1"),
        RevenueCatRequestError,
      );
    });
  } finally {
    await mock.close();
  }
});

test("an unreachable RevenueCat surfaces as a request error", async () => {
  // Connection refused on loopback: no listener on port 1.
  await withEnv(
    { secret: "sk_test", baseUrl: "http://127.0.0.1:1" },
    async () => {
      await assert.rejects(
        deleteRevenueCatSubscriber("user-1"),
        RevenueCatRequestError,
      );
    },
  );
});

test("without a secret key the deletion is refused before any request", async () => {
  await withEnv({ baseUrl: "http://127.0.0.1:1" }, async () => {
    await assert.rejects(
      deleteRevenueCatSubscriber("user-1"),
      RevenueCatConfigError,
    );
  });
});
