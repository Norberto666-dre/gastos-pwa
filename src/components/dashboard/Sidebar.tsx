"use client";

import { Plus } from "lucide-react";

import { ConnectionStatus } from "@/components/ConnectionStatus";
import { Logo } from "@/components/Logo";
import { NAV_ITEMS } from "@/components/dashboard/nav-items";
import { useFinance } from "@/context/FinanceContext";
import type { ViewId } from "@/lib/types";

interface SidebarProps {
  active: ViewId;
  onChange: (view: ViewId) => void;
  onAdd: () => void;
}

export function Sidebar({ active, onChange, onAdd }: SidebarProps) {
  const { state } = useFinance();

  return (
    <aside
      className="sticky top-0 hidden h-dvh w-[252px] shrink-0 flex-col border-r border-line/80 px-4 pb-6 lg:flex"
      style={{
        paddingTop: "calc(env(safe-area-inset-top, 0px) + 1.5rem)",
      }}
    >
      <div className="flex items-center gap-3 px-2">
        <Logo size={46} priority />
        <div className="min-w-0">
          <p className="truncate font-display text-lg font-semibold leading-tight text-ink">
            Mi Cartera
          </p>
          <p className="text-[9px] font-bold uppercase tracking-[0.17em] text-muted">
            Ábaco financiero
          </p>
        </div>
      </div>

      <button type="button" onClick={onAdd} className="btn-primary mt-6 w-full">
        <Plus className="h-4 w-4" aria-hidden="true" />
        Nuevo movimiento
      </button>

      <nav aria-label="Secciones de la app" className="mt-6 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              aria-current={isActive ? "page" : undefined}
              className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                isActive
                  ? "bg-brand-soft font-bold text-brand"
                  : "font-medium text-muted hover:bg-surface-2/70 hover:text-ink"
              }`}
            >
              {isActive ? (
                <span
                  className="absolute left-0 h-5 w-1 rounded-full bg-amber"
                  aria-hidden="true"
                />
              ) : null}
              <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              <span className="min-w-0 flex-1 text-left">{item.label}</span>
              {item.id === "movimientos" && state.transactions.length > 0 ? (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${
                    isActive
                      ? "bg-brand text-on-brand"
                      : "bg-surface-2 text-muted"
                  }`}
                >
                  {state.transactions.length}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      <div className="mt-auto space-y-3 pt-6">
        <div className="rounded-2xl border border-line bg-surface/70 p-3.5">
          <p className="eyebrow">Este dispositivo</p>
          <p className="mt-1.5 text-xs leading-5 text-muted">
            Tus datos nunca salen de aquí. Funciona sin conexión.
          </p>
          <div className="mt-2.5">
            <ConnectionStatus />
          </div>
        </div>
        <p className="px-1 text-[10px] leading-4 text-muted">
          Cuentas claras, incluso sin señal.
        </p>
      </div>
    </aside>
  );
}
