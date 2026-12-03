"use client";

import {
  Briefcase,
  Bus,
  Copy,
  Ellipsis,
  Trash2,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";

import { CATEGORY_LABELS } from "@/lib/constants";
import { formatDate, formatMoney } from "@/lib/format";
import type { Category, Transaction } from "@/lib/types";

interface TransactionItemProps {
  transaction: Transaction;
  onDelete: (id: string) => void;
}

const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  transporte: Bus,
  alimentos: UtensilsCrossed,
  copias: Copy,
  materiales: Briefcase,
  salario: Briefcase,
  otros: Ellipsis,
};

export function TransactionItem({
  transaction,
  onDelete,
}: TransactionItemProps) {
  const isIncome = transaction.type === "ingreso";
  const Icon = CATEGORY_ICONS[transaction.category];

  return (
    <li className="flex items-center gap-3 py-3">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
          isIncome
            ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300"
            : "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-300"
        }`}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
          {transaction.concept}
        </p>
        <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
          {CATEGORY_LABELS[transaction.category]} ·{" "}
          {formatDate(transaction.createdAt)}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <span
          className={`whitespace-nowrap text-sm font-bold tabular-nums ${
            isIncome
              ? "text-emerald-600 dark:text-emerald-400"
              : "text-red-600 dark:text-red-400"
          }`}
        >
          {isIncome ? "+" : "-"}
          {formatMoney(transaction.amount)}
        </span>
        <button
          type="button"
          onClick={() => onDelete(transaction.id)}
          aria-label="Eliminar movimiento"
          title={`Eliminar ${transaction.concept}`}
          className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-400 transition hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 dark:hover:bg-red-500/10 dark:hover:text-red-400"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}
