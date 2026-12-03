"use client";

import { useMemo, useState } from "react";

import { getExpenseBreakdown } from "@/lib/analytics";
import {
  CATEGORY_COLORS,
  CATEGORY_SHORT_LABELS,
} from "@/lib/category-style";
import { formatMoney, formatPercent } from "@/lib/format";
import type { Transaction } from "@/lib/types";

interface CategoryDonutProps {
  transactions: Transaction[];
  size?: "sm" | "md";
}

const SIZE = 180;
const STROKE = 24;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function CategoryDonut({
  transactions,
  size = "md",
}: CategoryDonutProps) {
  const slices = useMemo(
    () => getExpenseBreakdown(transactions),
    [transactions],
  );
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const total = slices.reduce((sum, slice) => sum + slice.total, 0);
  const active = slices.find((slice) => slice.category === activeCategory);
  const displayTotal = active ? active.total : total;
  const displayLabel = active ? active.label : "En gastos";
  const displayShare = active ? active.share : 100;
  const donutSize = size === "sm" ? "h-40 w-40" : "h-[180px] w-[180px]";

  return (
    <div className="chart-split">
      <div className={`relative ${donutSize} shrink-0`}>
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="h-full w-full -rotate-90"
          role="img"
          aria-label={
            total > 0
              ? `Distribución de gastos: ${slices
                  .map(
                    (slice) =>
                      `${slice.label} ${formatPercent(slice.share)} por ciento`,
                  )
                  .join(", ")}`
              : "Aún no hay gastos registrados"
          }
        >
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke="var(--line)"
            strokeWidth={STROKE}
          />
          {total > 0
            ? (() => {
                let offset = 0;

                return slices.map((slice) => {
                  const length = (slice.share / 100) * CIRCUMFERENCE;
                  const dash = Math.max(length - (slices.length > 1 ? 3.5 : 0), 0.5);
                  const circle = (
                    <circle
                      key={slice.category}
                      cx={SIZE / 2}
                      cy={SIZE / 2}
                      r={RADIUS}
                      fill="none"
                      stroke={CATEGORY_COLORS[slice.category]}
                      strokeWidth={
                        activeCategory === slice.category ? STROKE + 4 : STROKE
                      }
                      strokeDasharray={`${dash} ${CIRCUMFERENCE - dash}`}
                      strokeDashoffset={-offset}
                      opacity={
                        activeCategory && activeCategory !== slice.category
                          ? 0.42
                          : 1
                      }
                      className="transition-[stroke-width,opacity] duration-200"
                    />
                  );

                  offset += length;

                  return circle;
                });
              })()
            : null}
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="max-w-[110px] truncate text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
            {total > 0 ? displayLabel : "Sin gastos"}
          </span>
          <span className="mt-1 font-display text-[1.6rem] font-semibold leading-none tabular-nums text-ink">
            {formatMoney(displayTotal)}
          </span>
          {total > 0 ? (
            <span className="mt-1 text-[11px] font-semibold tabular-nums text-muted">
              {active ? `${formatPercent(displayShare)}% del total` : "este periodo"}
            </span>
          ) : null}
        </div>
      </div>

      {total > 0 ? (
        <ul className="w-full min-w-0 flex-1 space-y-1">
          {slices.map((slice) => {
            const isActive = activeCategory === slice.category;

            return (
              <li key={slice.category}>
                <button
                  type="button"
                  onMouseEnter={() => setActiveCategory(slice.category)}
                  onMouseLeave={() => setActiveCategory(null)}
                  onFocus={() => setActiveCategory(slice.category)}
                  onBlur={() => setActiveCategory(null)}
                  onClick={() =>
                    setActiveCategory(isActive ? null : slice.category)
                  }
                  aria-pressed={isActive}
                  className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition ${
                    isActive ? "bg-surface-2" : "hover:bg-surface-2/60"
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: CATEGORY_COLORS[slice.category] }}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1 truncate text-xs font-medium text-ink">
                    {CATEGORY_SHORT_LABELS[slice.category]}
                  </span>
                  <span className="shrink-0 text-xs font-bold tabular-nums text-ink">
                    {formatPercent(slice.share)}%
                  </span>
                  <span className="shrink-0 text-[11px] tabular-nums text-muted">
                    {formatMoney(slice.total)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="max-w-[15rem] text-center text-xs leading-5 text-muted sm:text-left">
          Registra tu primer gasto para ver cómo se reparte tu dinero por
          categoría.
        </p>
      )}
    </div>
  );
}
