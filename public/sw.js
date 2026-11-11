/* Only these public, user-independent assets may enter Cache Storage. */
const CACHE_NAME = "postparse-v1";
const OFFLINE_URL = "/offline.html";
const STATIC_ASSETS = [
  OFFLINE_URL,
  "/icons/postparse-192.png",
  "/icons/postparse-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      // Omit cookies and reject redirects so a sign-in response cannot be cached.
      const entries = await Promise.all(
        STATIC_ASSETS.map(async (path) => {
          const response = await fetch(path, {
            credentials: "omit",
            cache: "no-store",
            redirect: "error",
          });
          const expectedType = path.endsWith(".png")
            ? "image/png"
            : "text/html";
          if (
            !response.ok ||
            response.type === "opaque" ||
            !response.headers.get("content-type")?.includes(expectedType)
          ) {
            throw new Error("PostParse offline asset unavailable.");
          }
          return [path, response];
        }),
      );
      const cache = await caches.open(CACHE_NAME);
      await Promise.all(
        entries.map(([path, response]) => cache.put(path, response)),
      );
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => /^postparse-v\d+$/.test(key) && key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  // Never store navigations, including /app, sign-in, or authenticated HTML.
  // Bypass the HTTP cache too; only the generic offline page is read on failure.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request, { cache: "no-store" }).catch(async () => {
        const cache = await caches.open(CACHE_NAME);
        return (
          (await cache.match(OFFLINE_URL)) ||
          new Response("You’re offline. Reconnect to use PostParse.", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          })
        );
      }),
    );
    return;
  }

  // APIs, uploads, Next.js data, and all other requests pass through untouched.
  if (!url.search && STATIC_ASSETS.includes(url.pathname)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        return (
          (await cache.match(url.pathname)) ||
          fetch(request, { cache: "no-store" })
        );
      })(),
    );
  }
});
