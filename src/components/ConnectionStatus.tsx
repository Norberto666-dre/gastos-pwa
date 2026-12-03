"use client";

import { useEffect, useRef } from "react";

import { useToast } from "@/context/ToastContext";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";

export function ConnectionStatus() {
  const isOnline = useOnlineStatus();
  const { showToast } = useToast();
  const previousStatus = useRef<boolean | null>(null);

  useEffect(() => {
    if (previousStatus.current === null) {
      previousStatus.current = isOnline;

      return;
    }

    if (previousStatus.current === isOnline) return;

    previousStatus.current = isOnline;
    showToast(
      isOnline
        ? "Conexión restablecida"
        : "Sin conexión: tus datos se guardan en el dispositivo",
      "info",
    );
  }, [isOnline, showToast]);

  return (
    <span
      role="status"
      aria-live="polite"
      className={`inline-flex h-9 items-center gap-2 rounded-full border px-3 text-xs font-semibold transition-colors ${
        isOnline
          ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300"
          : "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300"
      }`}
    >
      <span
        className={`relative flex h-2 w-2 rounded-full ${
          isOnline
            ? "bg-emerald-500 motion-safe:animate-pulse"
            : "bg-amber-500"
        }`}
        aria-hidden="true"
      />
      {isOnline ? "En línea" : "Modo Offline"}
    </span>
  );
}
