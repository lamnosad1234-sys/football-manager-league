const CACHE_NAME = "fml-1.0.8.2-shell";
const LEGACY_FML_CACHES = ["fml-1.0.7.1-shell", "fml-1.0.7.2-shell", "fml-1.0.8.0-shell", "fml-1.0.8.1-shell"];
const CORE = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/fml-icon.svg",
  "./icons/fml-icon-192.png",
  "./icons/fml-icon-512.png",
  "./icons/apple-touch-icon.png"
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(CORE);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    await Promise.all(LEGACY_FML_CACHES.map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);

    if (request.mode === "navigate") {
      try {
        const response = await fetch(request);
        if (response.ok) await cache.put("./index.html", response.clone());
        return response;
      } catch (_) {
        return (await cache.match("./index.html")) || Response.error();
      }
    }

    const cached = await cache.match(request);
    if (cached) return cached;

    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  })());
});
