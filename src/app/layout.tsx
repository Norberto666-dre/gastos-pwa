import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope } from "next/font/google";

import { AppShell } from "@/components/AppShell";

import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  axes: ["SOFT", "WONK", "opsz"],
});

export const metadata: Metadata = {
  title: "Mi Cartera | Gastos sin conexión",
  description:
    "Cartera digital personal 100% offline para registrar ingresos, gastos y alertas de presupuesto.",
  applicationName: "Mi Cartera",
  appleWebApp: {
    capable: true,
    title: "Mi Cartera",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      {
        url: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        url: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f0e5" },
    { media: "(prefers-color-scheme: dark)", color: "#0a1210" },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-MX" className={`${manrope.variable} ${fraunces.variable}`}>
      <body className="min-h-dvh font-sans text-ink antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
