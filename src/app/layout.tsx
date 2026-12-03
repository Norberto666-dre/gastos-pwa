import type { Metadata, Viewport } from "next";

import { AppShell } from "@/components/AppShell";

import "./globals.css";

export const metadata: Metadata = {
  title: "Mi Cartera | Gestión de Gastos",
  description:
    "Cartera digital personal 100% offline para registrar ingresos, gastos y alertas de presupuesto.",
  applicationName: "Mis Gastos",
  appleWebApp: {
    capable: true,
    title: "Mis Gastos",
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
  themeColor: "#059669",
  colorScheme: "light dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-MX">
      <body className="min-h-dvh text-slate-900 antialiased dark:text-slate-100">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
