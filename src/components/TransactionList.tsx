"use client";

import { useMemo } from "react";
import { ReceiptText } from "lucide-react";

import { TransactionItem } from "@/components/TransactionItem";
import { useFinance } from "@/context/FinanceContext";

export function TransactionList() {
  const { state, deleteTransaction } = useFinance();
  const sortedTransactions = useMemo(
    () =>
      [...state.transactions].sort(
        (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
      ),
    [state.transactions],
  );

  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <ReceiptText
            className="h-4 w-4 text-slate-400"
            aria-hidden="true"
          />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Movimientos
          </h2>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 tabular-nums dark:bg-slate-800 dark:text-slate-300">
          {sortedTransactions.length}
        </span>
      </div>

      {sortedTransactions.length === 0 ? (
        <div className="flex flex-col items-center px-5 py-10 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
            <ReceiptText className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
            Aún no tienes movimientos
          </p>
          <p className="mt-1 max-w-xs text-xs leading-5 text-slate-500 dark:text-slate-400">
            Registra tu primer gasto o ingreso y aparecerá en este historial.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 px-5 dark:divide-slate-800">
          {sortedTransactions.map((transaction) => (
            <TransactionItem
              key={transaction.id}
              transaction={transaction}
              onDelete={deleteTransaction}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
