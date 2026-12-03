"use client";

import { ConnectionStatus } from "@/components/ConnectionStatus";
import { InstallPrompt } from "@/components/InstallPrompt";
import { Logo } from "@/components/Logo";
import { NotificationButton } from "@/components/NotificationButton";

export function MobileHeader() {
  return (
    <header
      className="sticky top-0 z-30 border-b border-line/70 bg-paper/85 backdrop-blur-xl lg:hidden"
      style={{
        paddingTop: "env(safe-area-inset-top, 0px)",
      }}
    >
      <div className="flex h-16 items-center gap-2.5 px-4">
        <Logo size={38} priority />
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-[1.05rem] font-semibold leading-tight text-ink">
            Mi Cartera
          </p>
          <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-muted">
            Ábaco financiero
          </p>
        </div>
        <ConnectionStatus compact />
        <InstallPrompt compact />
        <NotificationButton compact />
      </div>
    </header>
  );
}
