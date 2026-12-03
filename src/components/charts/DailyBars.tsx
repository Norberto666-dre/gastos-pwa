"use client";

import { useMemo, useState } from "react";

import { getDailySeries } from "@/lib/analytics";
import { formatMoney, formatPercent } from "@/lib/format";
import type { Transaction } from "@/lib/types";

interface DailyBarsProps {
  transactions: Transaction[];
  days: number;
  showMetricToggle?: boolean;
}

type Metric = "gastos" | "ingresos";

export function DailyBars({
  transactions,
  days,
  showMetricToggle = false,
}: DailyBarsProps) {
  const [metric, setMetric] = useState<Metric>("gastos");
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const series = useMemo(
    () => getDailySeries(transactions, days),
    [transactions, days],
  );
  const valueOf = (point: (typeof series)[number]) =>
    metric === "gastos" ? point.expenses : point.income;
  const values = series.map(valueOf);
  const max = Math.max(...values, 1);
  const total = values.reduce((sum, value) => sum + value, 0);
  const average = total / Math.max(series.length, 1);
  const active =
    series.find((point) => point.key === selectedKey) ??
    [...series].reverse().find((point) => valueOf(point) > 0) ??
    series[series.length - 1];
  const activeValue = active ? valueOf(active) : 0;
  const hasData = total > 0;
  const diff =
    average > 0 ? ((activeValue - average) / average) * 100 : 0;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">
            {metric === "gastos" ? "Gasto" : "Ingreso"} ·{" "}
            {active?.fullLabel ?? "—"}
          </p>
          <p className="mt-0.5 font-display text-2xl font-semibold tabular-nums text-ink">
            {formatMoney(activeValue)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {hasData ? (
            <span className="rounded-full border border-line bg-surface-2/60 px-2.5 py-1 text-[10px] font-semibold tabular-nums text-muted">
              {diff >= 0 ? "+" : ""}
              {formatPercent(Math.abs(diff))}% vs promedio
            </span>
          ) : null}
          {showMetricToggle ? (
            <div
              role="group"
              aria-label="Métrica del gráfico"
              className="flex rounded-full border border-line bg-surface-2/70 p-0.5"
            >
              {(["gastos", "ingresos"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setMetric(option)}
                  aria-pressed={metric === option}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold capitalize transition ${
                    metric === option
                      ? "bg-surface text-ink shadow-sm"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      <div className="relative mt-4">
        {hasData ? (
          <div
            className="pointer-events-none absolute inset-x-0 z-0 border-t border-dashed border-line"
            style={{ bottom: `${Math.min((average / max) * 100, 100)}%` }}
          >
            <span className="absolute -top-2 right-0 bg-surface px-1 text-[9px] font-semibold text-muted">
              prom.
            </span>
          </div>
        ) : null}

        <div
          role="group"
          aria-label={`${metric === "gastos" ? "Gastos" : "Ingresos"} de los últimos ${days} días`}
          className="relative z-10 flex h-40 items-end gap-[3px] sm:gap-1"
        >
          {series.map((point, index) => {
            const value = valueOf(point);
            const height = hasData ? Math.max((value / max) * 100, 2) : 2;
            const isActive = active?.key === point.key;

            return (
              <button
                key={point.key}
                type="button"
                onClick={() => setSelectedKey(point.key)}
                aria-pressed={isActive}
                aria-label={`${point.fullLabel}: ${formatMoney(value)}`}
                title={`${point.fullLabel} · ${formatMoney(value)}`}
                className="group relative flex h-full min-w-0 flex-1 flex-col justify-end rounded-t-md outline-offset-2"
              >
                <span
                  className={`bar-grow block w-full rounded-t-[5px] transition-opacity ${
                    metric === "gastos" ? "bg-clay" : "bg-brand"
                  } ${isActive ? "opacity-100" : "opacity-60 group-hover:opacity-85"}`}
                  style={{
                    height: `${height}%`,
                    animationDelay: `${Math.min(index * 18, 240)}ms`,
                  }}
                />
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-2 flex gap-[3px] sm:gap-1" aria-hidden="true">
        {series.map((point, index) => {
          const showLabel =
            days <= 7 || index % 5 === 0 || index === series.length - 1;

          return (
            <span
              key={point.key}
              className={`min-w-0 flex-1 text-center text-[9px] font-semibold uppercase ${
                active?.key === point.key ? "text-ink" : "text-muted"
              }`}
            >
              {showLabel ? (days <= 7 ? point.weekday : point.day) : ""}
            </span>
          );
        })}
      </div>

      {!hasData ? (
        <p className="mt-3 text-center text-xs text-muted">
          Aún no hay {metric} en este periodo.
        </p>
      ) : null}
    </div>
  );
}
