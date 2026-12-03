"use client";

import type { CategorySlice } from "@/lib/analytics";
import {
  CATEGORY_COLORS,
  CATEGORY_SHORT_LABELS,
} from "@/lib/category-style";
import { formatMoney, formatPercent } from "@/lib/format";

interface TopCategoriesProps {
  slices: CategorySlice[];
  limit?: number;
}

export function TopCategories({ slices, limit = 5 }: TopCategoriesProps) {
  const visible = slices.slice(0, limit);
  const max = visible[0]?.total ?? 0;

  if (visible.length === 0) {
    return (
      <p className="text-xs leading-5 text-muted">
        Cuando registres gastos verás aquí tus categorías más fuertes.
      </p>
    );
  }

  return (
    <ol className="space-y-3">
      {visible.map((slice, index) => (
        <li key={slice.category}>
          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="flex min-w-0 items-center gap-2">
              <span className="w-4 shrink-0 font-display text-sm font-semibold text-muted">
                {index + 1}
              </span>
              <span className="truncate font-semibold text-ink">
                {CATEGORY_SHORT_LABELS[slice.category]}
              </span>
            </span>
            <span className="shrink-0 tabular-nums text-muted">
              {formatMoney(slice.total)} ·{" "}
              <span className="font-bold text-ink">
                {formatPercent(slice.share)}%
              </span>
            </span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-2">
            <div
              className="h-full rounded-full transition-[width] duration-700 ease-out"
              style={{
                width: `${max > 0 ? Math.max((slice.total / max) * 100, 4) : 0}%`,
                backgroundColor: CATEGORY_COLORS[slice.category],
              }}
            />
          </div>
        </li>
      ))}
    </ol>
  );
}
