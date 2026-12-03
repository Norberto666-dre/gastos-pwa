"use client";

import { Trash2 } from "lucide-react";

import { CATEGORY_COLORS, CATEGORY_ICONS } from "@/lib/category-style";
import { CATEGORY_LABELS } from "@/lib/constants";
import { formatMoney, formatTime } from "@/lib/format";
import type { Transaction } from "@/lib/types";

interface TransactionItemProps {
  transaction: Transaction;
  onDelete: (id: string) => void;
  showTime?: boolean;
}

export function TransactionItem({
  transaction,
  onDelete,
  showTime = true,
}: TransactionItemProps) {
  const isIncome = transaction.type === "ingreso";
  const Icon = CATEGORY_ICONS[transaction.category];
  const color = CATEGORY_COLORS[transaction.category];

  return (
    <li className="group flex items-center gap-3 py-3">
      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
        style={{
          backgroundColor: `color-mix(in srgb, ${color} 16%, transparent)`,
          color,
        }}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink">
          {transaction.concept}
        </p>
        <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-muted">
          <span className="truncate">{CATEGORY_LABELS[transaction.category]}</span>
          {showTime ? (
            <>
              <span aria-hidden="true" className="text-line">
                ·
              </span>
              <span className="tabular-nums">{formatTime(transaction.createdAt)}</span>
            </>
          ) : null}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-0.5">
        <span
          className={`whitespace-nowrap text-sm font-bold tabular-nums ${
            isIncome ? "text-brand" : "text-clay"
          }`}
        >
          {isIncome ? "+" : "−"}
          {formatMoney(transaction.amount)}
        </span>
        <button
          type="button"
          onClick={() => onDelete(transaction.id)}
          aria-label={`Eliminar ${transaction.concept}`}
          title={`Eliminar ${transaction.concept}`}
          className="flex h-10 w-10 items-center justify-center rounded-xl text-muted/60 transition hover:bg-clay-soft hover:text-clay focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}
