"use client";

import { useState } from "react";
import { Bell, BellOff, BellRing, Loader2, Send } from "lucide-react";

import { useToast } from "@/context/ToastContext";
import { useNotifications } from "@/hooks/useNotifications";

interface NotificationButtonProps {
  compact?: boolean;
}

export function NotificationButton({ compact = false }: NotificationButtonProps) {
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

  if (compact) {
    const isDenied = permission === "denied";
    const isGranted = permission === "granted";
    const label =
      permission === "unsupported"
        ? "Notificaciones no disponibles"
        : isDenied
          ? "Alertas bloqueadas en el navegador"
          : isGranted
            ? "Probar alerta de presupuesto"
            : "Activar alertas de presupuesto";

    return (
      <button
        type="button"
        onClick={
          isGranted ? handleTest : isDenied || permission === "unsupported" ? undefined : handleActivate
        }
        disabled={isBusy || permission === "unsupported" || isDenied}
        aria-label={label}
        title={label}
        className={`relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-ink transition hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-60 ${
          isDenied ? "text-amber" : isGranted ? "text-brand" : "text-muted"
        }`}
      >
        {isBusy ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : isDenied ? (
          <BellOff className="h-4 w-4" aria-hidden="true" />
        ) : isGranted ? (
          <BellRing className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Bell className="h-4 w-4" aria-hidden="true" />
        )}
        {isGranted ? (
          <span
            className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-amber"
            aria-hidden="true"
          />
        ) : null}
      </button>
    );
  }

  if (permission === "unsupported") {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface-2/60 p-4">
        <BellOff className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
        <div>
          <p className="text-sm font-semibold text-ink">
            Notificaciones no disponibles
          </p>
          <p className="mt-0.5 text-xs leading-5 text-muted">
            Este navegador no permite alertas del sistema. La app funciona igual.
          </p>
        </div>
      </div>
    );
  }

  if (permission === "denied") {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-amber/30 bg-amber-soft p-4">
        <BellOff className="mt-0.5 h-5 w-5 shrink-0 text-amber" aria-hidden="true" />
        <div>
          <p className="text-sm font-semibold text-ink">Alertas bloqueadas</p>
          <p className="mt-0.5 text-xs leading-5 text-muted">
            Actívalas desde la configuración del sitio en tu navegador. La app
            sigue funcionando sin alertas.
          </p>
        </div>
      </div>
    );
  }

  if (permission === "granted") {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-3 rounded-2xl border border-brand/25 bg-brand-soft p-4">
          <BellRing className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-ink">Alertas activas</p>
            <p className="mt-0.5 text-xs leading-5 text-muted">
              Te avisaremos al llegar al 80 % de tu presupuesto.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleTest}
          disabled={isBusy}
          className="btn-ghost w-full"
        >
          {isBusy ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="h-4 w-4" aria-hidden="true" />
          )}
          Enviar notificación de prueba
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={handleActivate}
        disabled={isBusy}
        className="btn-primary w-full"
      >
        {isBusy ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Bell className="h-4 w-4" aria-hidden="true" />
        )}
        Activar alertas de presupuesto
      </button>
      <p className="text-xs leading-5 text-muted">
        El navegador pedirá permiso una sola vez. Puedes desactivarlas cuando
        quieras desde la configuración del sitio.
      </p>
    </div>
  );
}
