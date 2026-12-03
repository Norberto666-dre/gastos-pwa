"use client";

import { ShieldCheck } from "lucide-react";

import { BudgetCard } from "@/components/BudgetCard";
import { BudgetProgress } from "@/components/BudgetProgress";
import { Header } from "@/components/Header";
import { SummaryCards } from "@/components/SummaryCards";
import { TransactionForm } from "@/components/TransactionForm";
import { TransactionList } from "@/components/TransactionList";
import { useFinance } from "@/context/FinanceContext";

function DashboardSkeleton() {
  return (
    <div
      className="space-y-4"
      aria-busy="true"
      aria-label="Cargando tu cartera"
    >
      <div className="h-48 animate-pulse rounded-3xl bg-slate-200/70 dark:bg-slate-800/70" />
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2 h-32 animate-pulse rounded-3xl bg-slate-200/70 dark:bg-slate-800/70" />
        <div className="h-24 animate-pulse rounded-3xl bg-slate-200/70 dark:bg-slate-800/70" />
        <div className="h-24 animate-pulse rounded-3xl bg-slate-200/70 dark:bg-slate-800/70" />
      </div>
      <div className="h-36 animate-pulse rounded-3xl bg-slate-200/70 dark:bg-slate-800/70" />
      <div className="h-80 animate-pulse rounded-3xl bg-slate-200/70 dark:bg-slate-800/70" />
      <div className="h-40 animate-pulse rounded-3xl bg-slate-200/70 dark:bg-slate-800/70" />
    </div>
  );
}

export default function Home() {
  const { isHydrated, state, summary } = useFinance();

  return (
    <div className="min-h-dvh">
      <Header />
      <main
        className="mx-auto w-full max-w-md px-4 pt-4"
        style={{
          paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 2rem)",
        }}
      >
        {isHydrated ? (
          <div className="space-y-4">
            <BudgetCard />
            <SummaryCards />
            <BudgetProgress
              percent={summary.budgetUsedPercent}
              spent={summary.totalExpenses}
              budget={state.budget}
            />
            <TransactionForm />
            <TransactionList />
            <p className="flex items-start justify-center gap-2 pb-2 pt-1 text-center text-xs leading-5 text-slate-500 dark:text-slate-400">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
              Tus datos viven solo en este dispositivo. La app funciona sin
              conexión.
            </p>
          </div>
        ) : (
          <DashboardSkeleton />
        )}
      </main>
    </div>
  );
}
