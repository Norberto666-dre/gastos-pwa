"use client";

import { formatMoney, formatPercent } from "@/lib/format";
import { getBudgetLevel } from "@/lib/finance";

interface BudgetRingProps {
  percent: number;
  spent: number;
  budget: number;
}

const SIZE = 184;
const STROKE = 15;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const LEVEL_COLOR = {
  ok: "var(--brand)",
  warning: "var(--amber)",
  danger: "var(--clay)",
} as const;

export function BudgetRing({ percent, spent, budget }: BudgetRingProps) {
  const level = getBudgetLevel(percent);
  const color = LEVEL_COLOR[level];
  const clamped = Math.min(Math.max(percent, 0), 100);
  const offset = CIRCUMFERENCE - (clamped / 100) * CIRCUMFERENCE;
  const hasBudget = budget > 0;
  const remaining = budget - spent;

  return (
    <div className="chart-split">
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(clamped)}
        aria-label="Porcentaje del presupuesto consumido"
        className="relative h-[184px] w-[184px] shrink-0"
      >
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="h-full w-full -rotate-90">
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke="var(--line)"
            strokeWidth={STROKE}
          />
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke={color}
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={hasBudget ? offset : CIRCUMFERENCE}
            className="budget-ring-fill"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-[2.5rem] font-semibold leading-none tabular-nums text-ink">
            {hasBudget ? `${formatPercent(percent)}%` : "—"}
          </span>
          <span className="mt-1 text-[11px] font-semibold text-muted">
            {hasBudget ? "del límite" : "sin límite"}
          </span>
        </div>
      </div>

      <div className="w-full min-w-0 space-y-2.5">
        <div className="flex items-center justify-between gap-3 text-xs">
          <span className="flex items-center gap-2 text-muted">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: color }}
              aria-hidden="true"
            />
            Gastado
          </span>
          <span className="font-semibold tabular-nums text-ink">
            {formatMoney(spent)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-3 text-xs">
          <span className="flex items-center gap-2 text-muted">
            <span className="h-2 w-2 rounded-full bg-line" aria-hidden="true" />
            Límite
          </span>
          <span className="font-semibold tabular-nums text-ink">
            {formatMoney(budget)}
          </span>
        </div>
        <div className="border-t border-line pt-2.5">
          <p className="text-xs text-muted">
            {hasBudget
              ? remaining >= 0
                ? "Te quedan"
                : "Excedido por"
              : "Define un límite para activar las alertas"}
          </p>
          {hasBudget ? (
            <p
              className={`font-display text-xl font-semibold tabular-nums ${
                remaining >= 0 ? "text-brand" : "text-clay"
              }`}
            >
              {formatMoney(Math.abs(remaining))}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
