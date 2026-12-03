"use client";

import { useCallback, useEffect, useState } from "react";

import { MobileHeader } from "@/components/dashboard/MobileHeader";
import { MobileTabBar } from "@/components/dashboard/MobileTabBar";
import { MovementSheet } from "@/components/dashboard/MovementSheet";
import { Sidebar } from "@/components/dashboard/Sidebar";
import {
  NAV_ITEMS,
  VIEW_META,
} from "@/components/dashboard/nav-items";
import { AnalyticsView } from "@/components/views/AnalyticsView";
import { MovementsView } from "@/components/views/MovementsView";
import { OverviewView } from "@/components/views/OverviewView";
import { SettingsView } from "@/components/views/SettingsView";
import { useFinance } from "@/context/FinanceContext";
import type { ViewId } from "@/lib/types";

function DashboardSkeleton() {
  return (
    <div
      className="space-y-4"
      aria-busy="true"
      aria-label="Cargando tu cartera"
    >
      <div className="space-y-2">
        <div className="h-3 w-32 animate-pulse rounded-full bg-surface-2" />
        <div className="h-9 w-64 animate-pulse rounded-xl bg-surface-2" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-12">
        <div className="h-64 animate-pulse rounded-card bg-surface-2 md:col-span-2 lg:col-span-8" />
        <div className="h-64 animate-pulse rounded-card bg-surface-2 lg:col-span-4" />
        <div className="h-56 animate-pulse rounded-card bg-surface-2 lg:col-span-5" />
        <div className="h-56 animate-pulse rounded-card bg-surface-2 lg:col-span-7" />
      </div>
    </div>
  );
}

export function Dashboard() {
  const { isHydrated } = useFinance();
  const [view, setView] = useState<ViewId>("resumen");
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const navigate = useCallback((nextView: ViewId) => {
    setView(nextView);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const openSheet = useCallback(() => setIsSheetOpen(true), []);
  const closeSheet = useCallback(() => setIsSheetOpen(false), []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "n" && event.key !== "N") return;

      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;

      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target?.isContentEditable
      ) {
        return;
      }

      if (event.metaKey || event.ctrlKey || event.altKey) return;

      event.preventDefault();
      setIsSheetOpen(true);
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const meta = VIEW_META[view];

  return (
    <div className="flex min-h-dvh">
      <a
        href="#contenido-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-on-brand"
      >
        Saltar al contenido
      </a>

      <Sidebar active={view} onChange={navigate} onAdd={openSheet} />

      <div className="min-w-0 flex-1">
        <MobileHeader />

        <main
          id="contenido-principal"
          className="app-main mx-auto w-full max-w-[1180px] px-4 pt-5 sm:px-6 lg:px-8 lg:pt-8"
        >
          {isHydrated ? (
            <div key={view} className="view-enter">
              <p className="sr-only" aria-live="polite">
                {meta.title}: {meta.subtitle}
              </p>

              {view === "resumen" ? (
                <OverviewView onAdd={openSheet} onNavigate={navigate} />
              ) : null}
              {view === "movimientos" ? (
                <MovementsView onAdd={openSheet} />
              ) : null}
              {view === "analisis" ? <AnalyticsView onAdd={openSheet} /> : null}
              {view === "ajustes" ? <SettingsView /> : null}
            </div>
          ) : (
            <DashboardSkeleton />
          )}

          <footer className="mt-8 hidden items-center justify-between gap-3 border-t border-line/70 pt-5 text-[11px] text-muted lg:flex">
            <span>
              {NAV_ITEMS.length} secciones · datos guardados en este dispositivo
            </span>
            <span>Atajo: pulsa N para un nuevo movimiento</span>
          </footer>
        </main>
      </div>

      <MobileTabBar active={view} onChange={navigate} onAdd={openSheet} />
      <MovementSheet open={isSheetOpen} onClose={closeSheet} />
    </div>
  );
}
