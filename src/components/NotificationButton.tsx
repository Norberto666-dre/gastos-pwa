"use client";

import { useState } from "react";
import { Bell, BellOff, BellRing, Loader2, Send } from "lucide-react";

import { useToast } from "@/context/ToastContext";
import { useNotifications } from "@/hooks/useNotifications";

export function NotificationButton() {
  const { permission, requestPermission, sendTestNotification } =
    useNotifications();
  const { showToast } = useToast();
  const [isBusy, setIsBusy] = useState(false);

  const handleActivate = async () => {
    if (isBusy) return;

    setIsBusy(true);

    try {
      const result = await requestPermission();

      if (result === "granted") {
        showToast("Alertas de presupuesto activadas", "success");
      } else if (result === "denied") {
        showToast(
          "Permiso denegado. La app sigue funcionando sin alertas.",
          "warning",
        );
      }
    } finally {
      setIsBusy(false);
    }
  };

  const handleTest = async () => {
    if (isBusy) return;

    setIsBusy(true);

    try {
      const sent = await sendTestNotification();

      showToast(
        sent
          ? "Notificación de prueba enviada"
          : "No se pudo enviar. Verifica que el service worker esté activo.",
        sent ? "success" : "warning",
      );
    } finally {
      setIsBusy(false);
    }
  };

  if (permission === "unsupported") {
    return (
      <button
        type="button"
        disabled
        className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-3 text-xs font-semibold text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
      >
        <BellOff className="h-4 w-4" aria-hidden="true" />
        Notificaciones no disponibles
      </button>
    );
  }

  if (permission === "denied") {
    return (
      <span className="inline-flex min-h-11 max-w-xs items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium leading-4 text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
        <BellOff className="h-4 w-4 shrink-0" aria-hidden="true" />
        Alertas bloqueadas. Actívalas en la configuración del navegador.
      </span>
    );
  }

  if (permission === "granted") {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex h-11 items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 text-xs font-semibold text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
          <BellRing className="h-4 w-4" aria-hidden="true" />
          Alertas activas
        </span>
        <button
          type="button"
          onClick={handleTest}
          disabled={isBusy}
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-wait disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {isBusy ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="h-4 w-4" aria-hidden="true" />
          )}
          Probar notificación
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleActivate}
      disabled={isBusy}
      className="inline-flex h-11 items-center gap-2 rounded-xl border border-emerald-200 bg-white px-3 text-xs font-semibold text-emerald-700 shadow-sm transition hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-wait disabled:opacity-60 dark:border-emerald-500/20 dark:bg-slate-900 dark:text-emerald-300 dark:hover:bg-emerald-500/10"
    >
      {isBusy ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        <Bell className="h-4 w-4" aria-hidden="true" />
      )}
      Activar alertas de presupuesto
    </button>
  );
}
