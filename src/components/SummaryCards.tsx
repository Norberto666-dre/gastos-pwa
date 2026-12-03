"use client";

import { TrendingDown, TrendingUp, Wallet } from "lucide-react";

import { useFinance } from "@/context/FinanceContext";
import { formatMoney } from "@/lib/format";

export function SummaryCards() {
  const { summary } = useFinance();
  const positiveBalance = summary.balance >= 0;

  return (
    <section
      aria-label="Resumen financiero"
      className="grid grid-cols-2 gap-3"
    >
      <div className="col-span-2 overflow-hidden rounded-3xl bg-slate-900 p-5 text-white shadow-lg shadow-slate-900/10 dark:bg-slate-900 dark:ring-1 dark:ring-slate-800">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Saldo disponible
            </p>
            <p
              className={`mt-1 text-3xl font-bold tracking-tight tabular-nums ${
                positiveBalance ? "text-emerald-300" : "text-red-300"
              }`}
            >
              {formatMoney(summary.balance)}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Ingresos menos egresos
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 p-3 text-emerald-300">
            <Wallet className="h-6 w-6" aria-hidden="true" />
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
          <TrendingUp className="h-4 w-4" aria-hidden="true" />
          <p className="text-xs font-semibold uppercase tracking-wide">
            Ingresos
          </p>
        </div>
        <p className="mt-2 text-xl font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
          {formatMoney(summary.totalIncome)}
        </p>
      </div>

      <div className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
          <TrendingDown className="h-4 w-4" aria-hidden="true" />
          <p className="text-xs font-semibold uppercase tracking-wide">
            Egresos
          </p>
        </div>
        <p className="mt-2 text-xl font-bold text-red-600 tabular-nums dark:text-red-400">
          {formatMoney(summary.totalExpenses)}
        </p>
      </div>
    </section>
  );
}
