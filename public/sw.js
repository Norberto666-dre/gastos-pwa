const VERSION = "v2";
const STATIC_CACHE = `gastos-static-${VERSION}`;
const RUNTIME_CACHE = `gastos-runtime-${VERSION}`;
const PRECACHE_URLS = [
  "/",
  "/offline.html",
  "/manifest.webmanifest",
  "/logo-abaco.svg",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-512.png",
  "/icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => ![STATIC_CACHE, RUNTIME_CACHE].includes(key))
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();

          caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy));

          return response;
        })
        .catch(async () => {
          const cached =
            (await caches.match(request)) ||
            (await caches.match("/")) ||
            (await caches.match("/offline.html"));

          return (
            cached ||
            new Response("Sin conexión", {
              status: 503,
              headers: { "Content-Type": "text/plain; charset=utf-8" },
            })
          );
        }),
    );

    return;
  }

  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname === "/logo-abaco.svg"
  ) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            const copy = response.clone();

            caches
              .open(STATIC_CACHE)
              .then((cache) => cache.put(request, copy));

            return response;
          }),
      ),
    );

    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          const copy = response.clone();

          caches
            .open(RUNTIME_CACHE)
            .then((cache) => cache.put(request, copy));

          return response;
        })
        .catch(() => cached);

      return cached || network;
    }),
  );
});

self.addEventListener("message", (event) => {
  const data = event.data || {};

  if (data.type === "BUDGET_ALERT") {
    const percent = Number(data.percent) || 0;
    const spent = Number(data.spent) || 0;
    const budget = Number(data.budget) || 0;
    const over = percent >= 100;
    const title = over ? "🚨 Presupuesto superado" : "⚠️ Presupuesto al límite";
    const body = over
      ? `Has superado tu presupuesto por $${Math.max(0, spent - budget).toFixed(2)}. Gastado: $${spent.toFixed(2)} de $${budget.toFixed(2)}.`
      : `Has consumido el ${Math.round(percent)}% de tu presupuesto. Te quedan $${Math.max(0, budget - spent).toFixed(2)}.`;

    event.waitUntil(
      self.registration.showNotification(title, {
        body,
        icon: "/icons/icon-192.png",
        badge: "/icons/icon-192.png",
        tag: "budget-alert",
        renotify: true,
        vibrate: [200, 100, 200],
        data: { url: "/" },
      }),
    );
  }

  if (data.type === "CACHE_URLS" && Array.isArray(data.urls)) {
    const urls = data.urls
      .filter((url) => typeof url === "string")
      .filter((url) => {
        try {
          const parsed = new URL(url, self.location.origin);

          return (
            parsed.origin === self.location.origin &&
            parsed.pathname !== "/sw.js"
          );
        } catch {
          return false;
        }
      })
      .slice(0, 100);

    event.waitUntil(
      caches.open(STATIC_CACHE).then((cache) =>
        Promise.all(
          urls.map((url) =>
            cache.add(url).catch(() => {
              // Un recurso que falla no debe invalidar el resto del app shell.
            }),
          ),
        ),
      ),
    );
  }

  if (data.type === "TEST_NOTIFICATION") {
    event.waitUntil(
      self.registration.showNotification("🔔 Alertas activas", {
        body: "Las notificaciones de presupuesto están funcionando.",
        icon: "/icons/icon-192.png",
        badge: "/icons/icon-192.png",
        tag: "budget-test",
        data: { url: "/" },
      }),
    );
  }

  if (data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          if ("focus" in client) return client.focus();
        }

        return self.clients.openWindow(event.notification.data?.url || "/");
      }),
  );
});
