"use client";

import { useRef, useState, type FormEvent } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Loader2,
  LockKeyhole,
  Plus,
} from "lucide-react";

import { useFinance } from "@/context/FinanceContext";
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
} from "@/lib/constants";
import {
  CATEGORY_ICONS,
  CATEGORY_SHORT_LABELS,
} from "@/lib/category-style";
import type {
  Category,
  TransactionField,
  TransactionInputErrors,
  TransactionType,
} from "@/lib/types";

interface TransactionFormProps {
  onSuccess?: () => void;
  autoFocus?: boolean;
  showHelper?: boolean;
}

const QUICK_AMOUNTS = [50, 100, 200, 500];

function getCategories(type: TransactionType) {
  return type === "ingreso" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}

function getFirstCategory(type: TransactionType): Category {
  return getCategories(type)[0].value;
}

export function TransactionForm({
  onSuccess,
  autoFocus = false,
  showHelper = true,
}: TransactionFormProps) {
  const { addTransaction } = useFinance();
  const [type, setType] = useState<TransactionType>("gasto");
  const [concept, setConcept] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<Category>(
    getFirstCategory("gasto"),
  );
  const [errors, setErrors] = useState<TransactionInputErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const conceptRef = useRef<HTMLInputElement>(null);
  const amountRef = useRef<HTMLInputElement>(null);
  const categories = getCategories(type);

  const clearFieldError = (field: TransactionField) => {
    setErrors((current) => {
      if (!current[field]) return current;

      return { ...current, [field]: undefined };
    });
  };

  const handleTypeChange = (nextType: TransactionType) => {
    if (nextType === type) return;

    setType(nextType);
    setCategory(getFirstCategory(nextType));
    clearFieldError("category");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (submittingRef.current) return;

    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      const result = addTransaction({
        concept,
        amount,
        type,
        category,
      });

      if (!result.ok) {
        setErrors(result.errors);

        return;
      }

      setConcept("");
      setAmount("");
      setCategory(getFirstCategory(type));
      setErrors({});

      if (onSuccess) {
        onSuccess();
      } else {
        requestAnimationFrame(() => conceptRef.current?.focus());
      }
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div
        role="group"
        aria-label="Tipo de movimiento"
        className="grid grid-cols-2 gap-1 rounded-full border border-line bg-surface-2/70 p-1"
      >
        <button
          type="button"
          onClick={() => handleTypeChange("gasto")}
          aria-pressed={type === "gasto"}
          className={`flex h-10 items-center justify-center gap-2 rounded-full text-sm font-bold transition ${
            type === "gasto"
              ? "bg-surface text-clay shadow-sm"
              : "text-muted hover:text-ink"
          }`}
        >
          <ArrowDownLeft className="h-4 w-4" aria-hidden="true" />
          Gasto
        </button>
        <button
          type="button"
          onClick={() => handleTypeChange("ingreso")}
          aria-pressed={type === "ingreso"}
          className={`flex h-10 items-center justify-center gap-2 rounded-full text-sm font-bold transition ${
            type === "ingreso"
              ? "bg-surface text-brand shadow-sm"
              : "text-muted hover:text-ink"
          }`}
        >
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          Ingreso
        </button>
      </div>

      <div className="rounded-2xl border border-line bg-surface-2/45 px-4 py-4 text-center">
        <label
          htmlFor="amount-input"
          className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted"
        >
          Monto (MXN)
        </label>
        <div className="mt-1 flex items-baseline justify-center gap-1">
          <span className="font-display text-2xl text-muted" aria-hidden="true">
            $
          </span>
          <input
            ref={amountRef}
            id="amount-input"
            name="amount"
            type="number"
            min="0.01"
            step="0.01"
            inputMode="decimal"
            value={amount}
            autoFocus={autoFocus}
            onChange={(event) => {
              setAmount(event.target.value);
              clearFieldError("amount");
            }}
            placeholder="0.00"
            aria-invalid={errors.amount ? true : undefined}
            aria-describedby={errors.amount ? "amount-error" : undefined}
            className="w-full max-w-[220px] rounded-lg bg-transparent text-center font-display text-[2.6rem] font-semibold leading-none tracking-tight text-ink outline-none tabular-nums placeholder:text-muted/45 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
          />
        </div>
        <div className="mt-3 flex flex-wrap justify-center gap-1.5">
          {QUICK_AMOUNTS.map((quickAmount) => {
            const isActive = Number(amount) === quickAmount;

            return (
              <button
                key={quickAmount}
                type="button"
                onClick={() => {
                  setAmount(String(quickAmount));
                  clearFieldError("amount");
                }}
                aria-pressed={isActive}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  isActive
                    ? "border-brand bg-brand text-on-brand"
                    : "border-line bg-surface text-muted hover:border-brand/50 hover:text-ink"
                }`}
              >
                ${quickAmount}
              </button>
            );
          })}
        </div>
        {errors.amount ? (
          <p
            id="amount-error"
            role="alert"
            className="mt-2 text-xs font-semibold text-clay"
          >
            {errors.amount}
          </p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="concept-input"
          className="mb-1.5 block text-xs font-bold text-ink"
        >
          Concepto
        </label>
        <input
          ref={conceptRef}
          id="concept-input"
          name="concept"
          type="text"
          maxLength={60}
          value={concept}
          onChange={(event) => {
            setConcept(event.target.value);
            clearFieldError("concept");
          }}
          placeholder="Ej. Pasaje al centro"
          aria-invalid={errors.concept ? true : undefined}
          aria-describedby={errors.concept ? "concept-error" : undefined}
          className="field"
        />
        {errors.concept ? (
          <p
            id="concept-error"
            role="alert"
            className="mt-1.5 text-xs font-semibold text-clay"
          >
            {errors.concept}
          </p>
        ) : null}
      </div>

      <div>
        <span className="mb-2 block text-xs font-bold text-ink">Categoría</span>
        <div
          role="group"
          aria-label="Categoría"
          className="grid grid-cols-2 gap-2"
        >
          {categories.map((option) => {
            const Icon = CATEGORY_ICONS[option.value];
            const isActive = category === option.value;

            return (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  setCategory(option.value);
                  clearFieldError("category");
                }}
                aria-pressed={isActive}
                className={`flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                  isActive
                    ? "border-brand bg-brand-soft text-ink"
                    : "border-line bg-surface text-muted hover:border-brand/40 hover:text-ink"
                }`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                    isActive
                      ? "bg-brand text-on-brand"
                      : "bg-surface-2 text-muted"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="min-w-0 truncate">
                  {CATEGORY_SHORT_LABELS[option.value]}
                </span>
              </button>
            );
          })}
        </div>
        {errors.category ? (
          <p
            id="category-error"
            role="alert"
            className="mt-1.5 text-xs font-semibold text-clay"
          >
            {errors.category}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="btn-primary h-12 w-full text-[0.95rem]"
      >
        {isSubmitting ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Plus className="h-4 w-4" aria-hidden="true" />
        )}
        {type === "gasto" ? "Registrar gasto" : "Registrar ingreso"}
      </button>

      {showHelper ? (
        <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted">
          <LockKeyhole className="h-3 w-3" aria-hidden="true" />
          Se guarda solo en este dispositivo
        </p>
      ) : null}
    </form>
  );
}
