"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { TOAST_DURATION_MS } from "@/lib/constants";
import { createId } from "@/lib/id";
import type { ToastItem, ToastVariant } from "@/lib/types";

const MAX_TOASTS = 4;
const EXIT_ANIMATION_MS = 180;

interface ToastContextValue {
  showToast: (message: string, variant: ToastVariant) => void;
  dismissToast: (id: string) => void;
  toasts: ToastItem[];
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef(new Map<string, ReturnType<typeof setTimeout>[]>());

  const registerTimer = useCallback((id: string, timer: ReturnType<typeof setTimeout>) => {
    const current = timersRef.current.get(id) ?? [];

    timersRef.current.set(id, [...current, timer]);
  }, []);

  const clearTimers = useCallback((id: string) => {
    const timers = timersRef.current.get(id);

    if (!timers) return;

    timers.forEach((timer) => clearTimeout(timer));
    timersRef.current.delete(id);
  }, []);

  const removeToast = useCallback(
    (id: string) => {
      clearTimers(id);
      setToasts((current) => current.filter((toast) => toast.id !== id));
    },
    [clearTimers],
  );

  const dismissToast = useCallback(
    (id: string) => {
      setToasts((current) =>
        current.map((toast) =>
          toast.id === id ? { ...toast, leaving: true } : toast,
        ),
      );

      registerTimer(
        id,
        setTimeout(() => removeToast(id), EXIT_ANIMATION_MS),
      );
    },
    [registerTimer, removeToast],
  );

  const showToast = useCallback(
    (message: string, variant: ToastVariant) => {
      const id = createId();

      setToasts((current) => {
        const next = [...current, { id, message, variant }];

        return next.length > MAX_TOASTS
          ? next.slice(next.length - MAX_TOASTS)
          : next;
      });

      const hideTimer = setTimeout(() => {
        setToasts((current) =>
          current.map((toast) =>
            toast.id === id ? { ...toast, leaving: true } : toast,
          ),
        );
      }, TOAST_DURATION_MS - EXIT_ANIMATION_MS);
      const removeTimer = setTimeout(
        () => removeToast(id),
        TOAST_DURATION_MS,
      );

      registerTimer(id, hideTimer);
      registerTimer(id, removeTimer);
    },
    [registerTimer, removeToast],
  );

  useEffect(() => {
    const timers = timersRef.current;

    return () => {
      timers.forEach((toastTimers) =>
        toastTimers.forEach((timer) => clearTimeout(timer)),
      );
      timers.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, dismissToast, toasts }}>
      {children}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast debe usarse dentro de ToastProvider");
  }

  return context;
}
