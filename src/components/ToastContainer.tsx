"use client";

import {
  CheckCircle2,
  Info,
  AlertTriangle,
  X,
  XCircle,
} from "lucide-react";

import { useToast } from "@/context/ToastContext";
import type { ToastVariant } from "@/lib/types";

const VARIANT_STYLES: Record<ToastVariant, string> = {
  success: "bg-emerald-600 text-white ring-emerald-700/20",
  warning: "bg-amber-400 text-amber-950 ring-amber-500/30",
  danger: "bg-red-600 text-white ring-red-700/20",
  info: "bg-slate-800 text-white ring-slate-900/20",
};

const VARIANT_ICONS: Record<ToastVariant, typeof CheckCircle2> = {
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: XCircle,
  info: Info,
};

export function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-50 flex flex-col items-center gap-2 px-3 sm:items-end sm:px-4"
      style={{
        paddingTop: "calc(env(safe-area-inset-top, 0px) + 0.75rem)",
      }}
    >
      {toasts.map((toast) => {
        const Icon = VARIANT_ICONS[toast.variant];

        return (
          <div
            key={toast.id}
            role={toast.variant === "danger" ? "alert" : "status"}
            aria-live={toast.variant === "danger" ? "assertive" : "polite"}
            className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl px-4 py-3 shadow-xl ring-1 backdrop-blur ${
              VARIANT_STYLES[toast.variant]
            } ${toast.leaving ? "toast-leaving" : "toast-entering"}`}
          >
            <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <p className="min-w-0 flex-1 text-sm font-medium leading-5">
              {toast.message}
            </p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Cerrar notificación"
              className="-mr-2 -mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition hover:bg-black/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
