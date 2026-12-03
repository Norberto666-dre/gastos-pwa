"use client";

import { Download, Share } from "lucide-react";

import { useToast } from "@/context/ToastContext";
import { useInstallPrompt } from "@/hooks/useInstallPrompt";

export function InstallPrompt() {
  const { canInstall, isInstalled, isIOS, promptInstall } = useInstallPrompt();
  const { showToast } = useToast();

  const handleInstall = async () => {
    const outcome = await promptInstall();

    if (outcome === "accepted") {
      showToast("Instalación iniciada. Busca Mis Gastos en tu inicio.", "success");
    } else if (outcome === "dismissed") {
      showToast("Puedes instalar la app cuando quieras.", "info");
    }
  };

  if (isInstalled) return null;

  if (canInstall) {
    return (
      <button
        type="button"
        onClick={handleInstall}
        className="inline-flex h-11 items-center gap-2 rounded-xl border border-emerald-200 bg-white px-3 text-xs font-semibold text-emerald-700 shadow-sm transition hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 dark:border-emerald-500/20 dark:bg-slate-900 dark:text-emerald-300 dark:hover:bg-emerald-500/10"
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        Instalar app
      </button>
    );
  }

  if (isIOS) {
    return (
      <details className="group relative">
        <summary className="flex h-11 cursor-pointer list-none items-center gap-2 rounded-xl border border-emerald-200 bg-white px-3 text-xs font-semibold text-emerald-700 shadow-sm transition hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 dark:border-emerald-500/20 dark:bg-slate-900 dark:text-emerald-300 dark:hover:bg-emerald-500/10 [&::-webkit-details-marker]:hidden">
          <Share className="h-4 w-4" aria-hidden="true" />
          Instalar en iPhone
        </summary>
        <div className="absolute right-0 z-40 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-4 text-xs leading-5 text-slate-600 shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
          <p className="font-semibold text-slate-900 dark:text-white">
            Para instalar en iPhone o iPad:
          </p>
          <ol className="mt-2 list-decimal space-y-1 pl-4">
            <li>Abre esta página en Safari.</li>
            <li>
              Toca el botón <strong>Compartir</strong>.
            </li>
            <li>
              Elige <strong>Añadir a pantalla de inicio</strong>.
            </li>
          </ol>
        </div>
      </details>
    );
  }

  return null;
}
