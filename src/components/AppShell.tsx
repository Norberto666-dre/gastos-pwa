import type { ReactNode } from "react";

import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { ToastContainer } from "@/components/ToastContainer";
import { FinanceProvider } from "@/context/FinanceContext";
import { ToastProvider } from "@/context/ToastContext";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <FinanceProvider>
        <ServiceWorkerRegister />
        {children}
        <ToastContainer />
      </FinanceProvider>
    </ToastProvider>
  );
}
