import type { MetadataRoute } from "next";

import {
  MANIFEST_NAME,
  MANIFEST_SHORT_NAME,
} from "@/lib/constants";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: MANIFEST_NAME,
    short_name: MANIFEST_SHORT_NAME,
    description:
      "Cartera digital personal que funciona sin conexión y alerta cuando te acercas a tu límite de gasto.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f4f0e5",
    theme_color: "#0e6b4f",
    lang: "es-MX",
    dir: "ltr",
    categories: ["finance", "productivity"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
