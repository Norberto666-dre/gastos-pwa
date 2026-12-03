"use client";

import { useEffect, useRef } from "react";

import { useToast } from "@/context/ToastContext";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";

interface ConnectionStatusProps {
  compact?: boolean;
}

export function ConnectionStatus({ compact = false }: ConnectionStatusProps) {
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

  if (compact) {
    return (
      <span
        role="status"
        aria-live="polite"
        title={isOnline ? "En línea" : "Modo offline"}
        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface"
      >
        <span
          className={`h-2.5 w-2.5 rounded-full ${
            isOnline ? "bg-brand motion-safe:pulse-soft" : "bg-amber"
          }`}
          aria-hidden="true"
        />
        <span className="sr-only">{isOnline ? "En línea" : "Modo offline"}</span>
      </span>
    );
  }

  return (
    <span
      role="status"
      aria-live="polite"
      className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-muted"
    >
      <span
        className={`h-2 w-2 rounded-full ${
          isOnline ? "bg-brand motion-safe:pulse-soft" : "bg-amber"
        }`}
        aria-hidden="true"
      />
      {isOnline ? "En línea" : "Modo offline"}
    </span>
  );
}
