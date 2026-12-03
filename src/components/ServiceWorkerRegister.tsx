"use client";

import { useEffect } from "react";

export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
      return;
    }

    const registerServiceWorker = () => {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .then(async (registration) => {
          await navigator.serviceWorker.ready;

          const resources = performance
            .getEntriesByType("resource")
            .map((entry) => entry.name)
            .filter((url) => {
              try {
                const parsed = new URL(url);

                return (
                  parsed.origin === window.location.origin &&
                  parsed.pathname !== "/sw.js"
                );
              } catch {
                return false;
              }
            });
          const urls = Array.from(
            new Set([window.location.href, ...resources]),
          );
          const worker =
            registration.active ?? navigator.serviceWorker.controller;

          worker?.postMessage({ type: "CACHE_URLS", urls });
        })
        .catch((error) => {
          console.warn("No se pudo registrar el Service Worker", error);
        });
    };

    if (document.readyState === "complete") {
      registerServiceWorker();

      return;
    }

    window.addEventListener("load", registerServiceWorker);

    return () => {
      window.removeEventListener("load", registerServiceWorker);
    };
  }, []);

  return null;
}
