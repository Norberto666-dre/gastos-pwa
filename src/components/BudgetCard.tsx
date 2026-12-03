"use client";

import { useId, useState, type FormEvent } from "react";
import { CircleDollarSign, Target } from "lucide-react";

import { useFinance } from "@/context/FinanceContext";
import { formatMoney, formatMoneyShort, formatPercent } from "@/lib/format";
import { getBudgetLevel } from "@/lib/finance";

const PRESETS = [1000, 2000, 5000];
const LEVEL_LABEL = {
  ok: "Con margen",
  warning: "Cuidado",
  danger: "Al límite",
} as const;

export function BudgetCard() {
  const { state, summary, updateBudget } = useFinance();
  const [draft, setDraft] = useState(String(state.budget));
  const [error, setError] = useState<string | null>(null);
  const sliderId = useId();
  const level = getBudgetLevel(summary.budgetUsedPercent);
  const numericDraft = Number(draft);
  const safeDraft = Number.isFinite(numericDraft) ? Math.max(0, numericDraft) : 0;
  const sliderMax = Math.max(
    10000,
    Math.ceil(state.budget / 1000) * 1000,
    Math.ceil(safeDraft / 1000) * 1000,
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const rawValue = draft.trim().replace(",", ".");

    if (rawValue === "" || !Number.isFinite(Number(rawValue))) {
      setError("Ingresa un presupuesto válido");

      return;
    }

    const result = updateBudget(Number(rawValue));

    if (!result.ok) {
      setError(result.error);

      return;
    }

    setError(null);
    setDraft(String(Number(rawValue)));
  };

  return (
    <section className="rounded-2xl border border-line bg-surface-2/45 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow">Límite de gasto</p>
          <p className="mt-1 font-display text-3xl font-semibold tabular-nums text-ink">
            {formatMoney(state.budget)}
          </p>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
            level === "ok"
              ? "bg-brand-soft text-brand"
              : level === "warning"
                ? "bg-amber-soft text-amber"
                : "bg-clay-soft text-clay"
          }`}
        >
          {LEVEL_LABEL[level]} · {formatPercent(summary.budgetUsedPercent)}%
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-xl border border-line bg-surface px-3 py-2">
          <p className="text-muted">Gastado</p>
          <p className="mt-0.5 font-semibold tabular-nums text-clay">
            {formatMoney(summary.totalExpenses)}
          </p>
        </div>
        <div className="rounded-xl border border-line bg-surface px-3 py-2">
          <p className="text-muted">Disponible</p>
          <p
            className={`mt-0.5 font-semibold tabular-nums ${
              summary.remainingBudget < 0 ? "text-clay" : "text-brand"
            }`}
          >
            {formatMoney(summary.remainingBudget)}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3" noValidate>
        <div>
          <label htmlFor={sliderId} className="sr-only">
            Ajustar presupuesto con control deslizante
          </label>
          <input
            id={sliderId}
            type="range"
            min={0}
            max={sliderMax}
            step={100}
            value={Math.min(safeDraft, sliderMax)}
            onChange={(event) => {
              setDraft(event.target.value);
              setError(null);
            }}
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-line"
          />
          <div className="mt-1 flex justify-between text-[10px] font-medium text-muted">
            <span>$0</span>
            <span>{formatMoney(sliderMax)}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setDraft(String(preset));
                setError(null);
              }}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                safeDraft === preset
                  ? "border-brand bg-brand text-on-brand"
                  : "border-line bg-surface text-muted hover:border-brand/50 hover:text-ink"
              }`}
            >
              {formatMoneyShort(preset)}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1">
            <CircleDollarSign
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <label htmlFor="budget-input" className="sr-only">
              Nuevo presupuesto
            </label>
            <input
              id="budget-input"
              name="budget"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={draft}
              onChange={(event) => {
                setDraft(event.target.value);
                setError(null);
              }}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "budget-error" : undefined}
              className="field pl-9 font-semibold tabular-nums"
            />
          </div>
          <button type="submit" className="btn-primary shrink-0 px-4">
            Guardar
          </button>
        </div>

        {error ? (
          <p id="budget-error" role="alert" className="text-xs font-semibold text-clay">
            {error}
          </p>
        ) : (
          <p className="flex items-center gap-1.5 text-xs text-muted">
            <Target className="h-3.5 w-3.5 text-amber" aria-hidden="true" />
            El progreso y las alertas se recalculan al instante.
          </p>
        )}
      </form>
    </section>
  );
}
