"use client";

import {
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  ArrowDownCircle,
  ArrowUpCircle,
  CircleDollarSign,
  Loader2,
  Plus,
} from "lucide-react";

import { useFinance } from "@/context/FinanceContext";
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
} from "@/lib/constants";
import type {
  Category,
  TransactionField,
  TransactionInputErrors,
  TransactionType,
} from "@/lib/types";

function getCategories(type: TransactionType) {
  return type === "ingreso" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}

function getFirstCategory(type: TransactionType): Category {
  return getCategories(type)[0].value;
}

export function TransactionForm() {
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
      requestAnimationFrame(() => conceptRef.current?.focus());
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-2">
        <Plus className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          Registrar movimiento
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
        <div
          role="group"
          aria-label="Tipo de movimiento"
          className="grid grid-cols-2 gap-1 rounded-2xl bg-slate-100 p-1 dark:bg-slate-800"
        >
          <button
            type="button"
            onClick={() => handleTypeChange("gasto")}
            aria-pressed={type === "gasto"}
            className={`flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold transition ${
              type === "gasto"
                ? "bg-white text-red-600 shadow-sm dark:bg-slate-700 dark:text-red-300"
                : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            <ArrowDownCircle className="h-4 w-4" aria-hidden="true" />
            Gasto
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange("ingreso")}
            aria-pressed={type === "ingreso"}
            className={`flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold transition ${
              type === "ingreso"
                ? "bg-white text-emerald-600 shadow-sm dark:bg-slate-700 dark:text-emerald-300"
                : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            <ArrowUpCircle className="h-4 w-4" aria-hidden="true" />
            Ingreso
          </button>
        </div>

        <div>
          <label
            htmlFor="concept-input"
            className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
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
            className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
          {errors.concept ? (
            <p
              id="concept-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
            >
              {errors.concept}
            </p>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2">
          <div className="min-w-0">
            <label
              htmlFor="amount-input"
              className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Monto (MXN)
            </label>
            <div className="relative">
              <CircleDollarSign
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="amount-input"
                name="amount"
                type="number"
                min="0.01"
                step="0.01"
                inputMode="decimal"
                value={amount}
                onChange={(event) => {
                  setAmount(event.target.value);
                  clearFieldError("amount");
                }}
                placeholder="0.00"
                aria-invalid={errors.amount ? true : undefined}
                aria-describedby={errors.amount ? "amount-error" : undefined}
                className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            {errors.amount ? (
              <p
                id="amount-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
              >
                {errors.amount}
              </p>
            ) : null}
          </div>

          <div className="min-w-0">
            <label
              htmlFor="category-input"
              className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Categoría
            </label>
            <select
              id="category-input"
              name="category"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value as Category);
                clearFieldError("category");
              }}
              aria-invalid={errors.category ? true : undefined}
              aria-describedby={errors.category ? "category-error" : undefined}
              className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-base text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {categories.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {errors.category ? (
              <p
                id="category-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
              >
                {errors.category}
              </p>
            ) : null}
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 active:scale-[0.99] disabled:cursor-wait disabled:opacity-60"
        >
          {isSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Plus className="h-4 w-4" aria-hidden="true" />
          )}
          {type === "gasto" ? "Registrar gasto" : "Registrar ingreso"}
        </button>
      </form>
    </section>
  );
}
