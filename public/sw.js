const CACHE_NAME = "navaigator-tgs-v1";

const CORE_ASSETS = [
  "/",
  "/index.html",
  "/manifest.webmanifest",
  "/navaigator-logo.png",
  "/navaigator-icon-512.png",
  "/tgis-floorplan.svg",
  "/expo2-floorplan.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await Promise.allSettled(
        CORE_ASSETS.map((url) =>
          cache.add(new Request(url, { cache: "reload" })).catch(() => {})
        )
      );

      // Automatically precache Vite-built hashed JS/CSS assets referenced in index.html
      try {
        const res = await fetch("/index.html", { cache: "reload" });
        if (res && res.ok) {
          const html = await res.text();
          const assetMatches = html.match(/\/assets\/[^"'\s>]+\.(?:js|css)/g) || [];
          const uniqueAssets = [...new Set(assetMatches)];
          await Promise.allSettled(
            uniqueAssets.map((url) => cache.add(url).catch(() => {}))
          );
        }
      } catch {
        // Ignore if offline during install
      }

      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.map((key) => (key !== CACHE_NAME ? caches.delete(key) : Promise.resolve()))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never cache Vite dev server HMR / source modules
  if (
    url.pathname.startsWith("/@") ||
    url.pathname.startsWith("/src/") ||
    url.pathname.includes("node_modules")
  ) {
    return;
  }

  // HTML navigations: network-first with offline fallback to cached shell
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const networkResponse = await fetch(request);
          if (networkResponse && networkResponse.ok) {
            const cache = await caches.open(CACHE_NAME);
            cache.put("/index.html", networkResponse.clone()).catch(() => {});
          }
          return networkResponse;
        } catch {
          const cache = await caches.open(CACHE_NAME);
          return (
            (await cache.match("/index.html")) ||
            (await cache.match("/")) ||
            Response.error()
          );
        }
      })()
    );
    return;
  }

  // Static assets (JS, CSS, SVGs, PNGs): cache-first with background refresh
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request);
      if (cached) {
        fetch(request)
          .then((res) => {
            if (res && res.ok) cache.put(request, res.clone()).catch(() => {});
          })
          .catch(() => {});
        return cached;
      }

      try {
        const networkResponse = await fetch(request);
        if (networkResponse && networkResponse.ok) {
          cache.put(request, networkResponse.clone()).catch(() => {});
        }
        return networkResponse;
      } catch {
        return cached || Response.error();
      }
    })()
  );
});
