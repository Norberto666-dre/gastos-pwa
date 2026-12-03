"use client";

import { Plus } from "lucide-react";

import { NAV_ITEMS } from "@/components/dashboard/nav-items";
import type { ViewId } from "@/lib/types";

interface MobileTabBarProps {
  active: ViewId;
  onChange: (view: ViewId) => void;
  onAdd: () => void;
}

export function MobileTabBar({ active, onChange, onAdd }: MobileTabBarProps) {
  return (
    <nav
      aria-label="Navegación principal"
      className="fixed inset-x-0 bottom-0 z-40 lg:hidden"
      style={{
        paddingBottom: "max(env(safe-area-inset-bottom, 0px), 0.5rem)",
      }}
    >
      <div className="mx-auto w-full max-w-md px-3">
        <div className="grid grid-cols-5 items-end rounded-[1.7rem] border border-line bg-surface/95 px-1.5 pt-1.5 shadow-[0_-12px_40px_-20px_rgb(22_36_29_/_0.35)] backdrop-blur-xl">
          {NAV_ITEMS.slice(0, 2).map((item) => (
            <TabButton
              key={item.id}
              id={item.id}
              label={item.label}
              active={active === item.id}
              onChange={onChange}
            />
          ))}

          <div className="flex justify-center">
            <button
              type="button"
              onClick={onAdd}
              aria-label="Registrar movimiento"
              className="-mt-7 flex h-14 w-14 items-center justify-center rounded-full bg-brand text-on-brand shadow-[0_12px_24px_-8px_rgb(14_107_79_/_0.7)] ring-4 ring-paper transition active:scale-95"
            >
              <Plus className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>

          {NAV_ITEMS.slice(2).map((item) => (
            <TabButton
              key={item.id}
              id={item.id}
              label={item.label}
              active={active === item.id}
              onChange={onChange}
            />
          ))}
        </div>
      </div>
    </nav>
  );
}

interface TabButtonProps {
  id: ViewId;
  label: string;
  active: boolean;
  onChange: (view: ViewId) => void;
}

function TabButton({ id, label, active, onChange }: TabButtonProps) {
  const item = NAV_ITEMS.find((navItem) => navItem.id === id);
  const Icon = item?.icon;

  return (
    <button
      type="button"
      onClick={() => onChange(id)}
      aria-current={active ? "page" : undefined}
      className={`flex h-14 flex-col items-center justify-center gap-1 rounded-xl text-[9px] font-bold transition ${
        active ? "text-brand" : "text-muted hover:text-ink"
      }`}
    >
      {Icon ? <Icon className="h-5 w-5" aria-hidden="true" /> : null}
      <span className="truncate">{label}</span>
      <span
        className={`h-1 w-1 rounded-full ${active ? "bg-amber" : "bg-transparent"}`}
        aria-hidden="true"
      />
    </button>
  );
}
