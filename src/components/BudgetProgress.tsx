"use client";

import { AlertTriangle, Gauge } from "lucide-react";

import { getBudgetLevel } from "@/lib/finance";
import { formatMoney, formatPercent } from "@/lib/format";

interface BudgetProgressProps {
  percent: number;
  spent: number;
  budget: number;
}

const LEVEL_STYLES = {
  ok: {
    bar: "bg-emerald-500",
    badge:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300",
  },
  warning: {
    bar: "bg-amber-500",
    badge:
      "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300",
  },
  danger: {
    bar: "bg-red-500",
    badge: "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300",
  },
} as const;

export function BudgetProgress({
  percent,
  spent,
  budget,
}: BudgetProgressProps) {
  const level = getBudgetLevel(percent);
  const styles = LEVEL_STYLES[level];
  const clampedPercent = Math.min(Math.max(percent, 0), 100);
  const exceeded = budget > 0 && spent > budget;

  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Gauge
            className="h-4 w-4 text-slate-400"
            aria-hidden="true"
          />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Presupuesto consumido
          </h2>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-bold tabular-nums ${styles.badge}`}
        >
          {formatPercent(percent)}%
        </span>
      </div>

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(clampedPercent)}
        aria-label="Porcentaje del presupuesto consumido"
        className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
      >
        <div
          className={`budget-bar-fill h-full rounded-full ${styles.bar}`}
          style={{ width: `${clampedPercent}%` }}
        />
      </div>

      {budget === 0 ? (
        <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-500"
            aria-hidden="true"
          />
          Define un presupuesto para ver tu progreso.
        </p>
      ) : (
        <>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
            Has gastado{" "}
            <strong className="font-semibold text-slate-900 tabular-nums dark:text-white">
              {formatMoney(spent)}
            </strong>{" "}
            de{" "}
            <strong className="font-semibold text-slate-900 tabular-nums dark:text-white">
              {formatMoney(budget)}
            </strong>{" "}
            ({formatPercent(percent)}%).
          </p>
          {exceeded ? (
            <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              Presupuesto excedido por {formatMoney(spent - budget)}
            </p>
          ) : (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Te quedan{" "}
              <span className="font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                {formatMoney(budget - spent)}
              </span>{" "}
              de presupuesto.
            </p>
          )}
        </>
      )}
    </section>
  );
}
