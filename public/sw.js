/* Service worker — Restaurateur
   Met en cache le menu QR, le suivi de commande et le site public,
   et sert une page dédiée lorsque le réseau est indisponible. */

const VERSION = "restorateur-shell-v1";
const RUNTIME = "restorateur-runtime-v1";
const SHELL = ["/offline.html", "/manifest.webmanifest", "/icon.svg"];
const PAGES = ["/menu/", "/order/", "/m/"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== VERSION && key !== RUNTIME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request));
    return;
  }

  const isAsset =
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/_next/image") ||
    /\.(png|jpe?g|webp|gif|svg|woff2?|ico)$/i.test(url.pathname);

  if (isAsset) event.respondWith(cacheFirst(request));
});

async function networkFirst(request) {
  const runtime = await caches.open(RUNTIME);
  try {
    const response = await fetch(request);
    if (response.ok) {
      const url = new URL(request.url);
      if (PAGES.some((prefix) => url.pathname.startsWith(prefix))) {
        runtime.put(request, response.clone()).catch(() => {});
      }
    }
    return response;
  } catch {
    const cached =
      (await runtime.match(request)) ||
      (await caches.match(request)) ||
      (await caches.match("/offline.html"));
    return cached || Response.error();
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  try {
    const response = await fetch(request);
    if (response.ok && response.type === "basic") {
      const runtime = await caches.open(RUNTIME);
      runtime.put(request, response.clone()).catch(() => {});
    }
    return response;
  } catch {
    return (await caches.match("/offline.html")) || Response.error();
  }
}

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") self.skipWaiting();
});
