"use client";

import { useState, type FormEvent } from "react";
import { CircleDollarSign, Target } from "lucide-react";

import { useFinance } from "@/context/FinanceContext";
import { formatMoney } from "@/lib/format";

export function BudgetCard() {
  const { state, updateBudget } = useFinance();
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const rawValue = String(formData.get("budget") ?? "").trim();

    if (rawValue === "") {
      setError("Ingresa un presupuesto válido");

      return;
    }

    const result = updateBudget(Number(rawValue));

    setError(result.ok ? null : result.error);
  };

  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Presupuesto límite
          </p>
          <p className="mt-1 text-3xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
            {formatMoney(state.budget)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Tu tope de gasto para este periodo
          </p>
        </div>
        <div className="rounded-2xl bg-emerald-50 p-3 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300">
          <Target className="h-6 w-6" aria-hidden="true" />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <div className="min-w-0 flex-1">
          <label htmlFor="budget-input" className="sr-only">
            Nuevo presupuesto
          </label>
          <div className="relative">
            <CircleDollarSign
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="budget-input"
              key={state.budget}
              name="budget"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              defaultValue={state.budget}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "budget-error" : undefined}
              className="h-11 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-base font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>
        <button
          type="submit"
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200 dark:focus-visible:outline-white"
        >
          Actualizar presupuesto
        </button>
      </form>

      {error ? (
        <p
          id="budget-error"
          role="alert"
          className="mt-2 text-xs font-medium text-red-600 dark:text-red-400"
        >
          {error}
        </p>
      ) : (
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Puedes cambiarlo cuando quieras; el progreso se recalcula al instante.
        </p>
      )}
    </section>
  );
}
