"use client";

import { Wallet } from "lucide-react";

import { ConnectionStatus } from "@/components/ConnectionStatus";
import { InstallPrompt } from "@/components/InstallPrompt";
import { NotificationButton } from "@/components/NotificationButton";

export function Header() {
  return (
    <header
      className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/85"
      style={{
        paddingTop: "calc(env(safe-area-inset-top, 0px) + 0.75rem)",
      }}
    >
      <div className="mx-auto w-full max-w-md px-4 pb-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-lg shadow-emerald-600/25">
              <Wallet className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                Mi Cartera
              </h1>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                Gastos sin conexión
              </p>
            </div>
          </div>
          <ConnectionStatus />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <NotificationButton />
          <InstallPrompt />
        </div>
      </div>
    </header>
  );
}
