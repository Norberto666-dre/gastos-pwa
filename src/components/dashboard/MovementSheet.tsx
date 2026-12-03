"use client";

import { useEffect, useRef } from "react";
import { Plus, X } from "lucide-react";

import { TransactionForm } from "@/components/TransactionForm";

interface MovementSheetProps {
  open: boolean;
  onClose: () => void;
}

export function MovementSheet({ open, onClose }: MovementSheetProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const previousFocus = document.activeElement as HTMLElement | null;
    const originalOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();

        return;
      }

      if (event.key !== "Tab") return;

      const panel = panelRef.current;

      if (!panel) return;

      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (!first || !last) return;

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
      previousFocus?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <button
        type="button"
        onClick={onClose}
        aria-label="Cerrar formulario"
        tabIndex={-1}
        className="backdrop-in absolute inset-0 cursor-default bg-[#07130f]/60 backdrop-blur-sm"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="movement-sheet-title"
        className="sheet-in relative z-10 max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[1.9rem] border border-line bg-surface px-5 pb-5 pt-4 shadow-2xl sm:rounded-[1.9rem] sm:px-6 sm:pb-6"
        style={{
          paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 1.25rem)",
        }}
      >
        <div className="mb-5 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <Plus className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="eyebrow">Nuevo movimiento</p>
              <h2
                id="movement-sheet-title"
                className="font-display text-xl font-semibold text-ink"
              >
                ¿Qué se movió?
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-muted transition hover:bg-surface-2 hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <TransactionForm onSuccess={onClose} autoFocus />
      </div>
    </div>
  );
}
