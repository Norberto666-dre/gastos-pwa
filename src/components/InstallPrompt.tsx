"use client";

import { Download, Share } from "lucide-react";

import { useToast } from "@/context/ToastContext";
import { useInstallPrompt } from "@/hooks/useInstallPrompt";

interface InstallPromptProps {
  compact?: boolean;
  showInstalledState?: boolean;
}

export function InstallPrompt({
  compact = false,
  showInstalledState = false,
}: InstallPromptProps) {
  const { canInstall, isInstalled, isIOS, promptInstall } = useInstallPrompt();
  const { showToast } = useToast();

  const handleInstall = async () => {
    const outcome = await promptInstall();

    if (outcome === "accepted") {
      showToast("Instalación iniciada. Busca Mi Cartera en tu inicio.", "success");
    } else if (outcome === "dismissed") {
      showToast("Puedes instalar la app cuando quieras.", "info");
    }
  };

  if (isInstalled) {
    if (!showInstalledState) return null;

    return (
      <div className="flex items-center gap-3 rounded-2xl border border-brand/25 bg-brand-soft p-4">
        <Download className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
        <div>
          <p className="text-sm font-semibold text-ink">App instalada</p>
          <p className="mt-0.5 text-xs leading-5 text-muted">
            Ábrela desde tu pantalla de inicio, incluso sin conexión.
          </p>
        </div>
      </div>
    );
  }

  if (canInstall) {
    if (compact) {
      return (
        <button
          type="button"
          onClick={handleInstall}
          aria-label="Instalar aplicación"
          title="Instalar aplicación"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-brand transition hover:bg-surface-2"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
        </button>
      );
    }

    return (
      <div className="space-y-3">
        <p className="text-xs leading-5 text-muted">
          Instálala para abrirla como una app, con su propio icono y sin barra
          del navegador.
        </p>
        <button type="button" onClick={handleInstall} className="btn-primary w-full">
          <Download className="h-4 w-4" aria-hidden="true" />
          Instalar aplicación
        </button>
      </div>
    );
  }

  if (isIOS) {
    if (compact) {
      return (
        <span
          title="En iPhone: Compartir → Añadir a pantalla de inicio"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-muted"
        >
          <Share className="h-4 w-4" aria-hidden="true" />
        </span>
      );
    }

    return (
      <div className="rounded-2xl border border-line bg-surface-2/60 p-4">
        <p className="flex items-center gap-2 text-sm font-semibold text-ink">
          <Share className="h-4 w-4 text-brand" aria-hidden="true" />
          Instalar en iPhone o iPad
        </p>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-xs leading-5 text-muted">
          <li>Abre esta página en Safari.</li>
          <li>
            Toca el botón <strong className="text-ink">Compartir</strong>.
          </li>
          <li>
            Elige{" "}
            <strong className="text-ink">Añadir a pantalla de inicio</strong>.
          </li>
        </ol>
      </div>
    );
  }

  if (compact) return null;

  return (
    <div className="rounded-2xl border border-line bg-surface-2/50 p-4">
      <p className="text-sm font-semibold text-ink">
        Añádela a tu pantalla de inicio
      </p>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-xs leading-5 text-muted">
        <li>
          En Chrome o Edge: abre el menú del navegador y elige{" "}
          <strong className="text-ink">Instalar aplicación</strong>.
        </li>
        <li>
          En Safari: toca <strong className="text-ink">Compartir</strong> →{" "}
          <strong className="text-ink">Añadir a pantalla de inicio</strong>.
        </li>
      </ol>
    </div>
  );
}
