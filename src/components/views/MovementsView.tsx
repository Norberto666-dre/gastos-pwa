"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Plus, ReceiptText, Search, X } from "lucide-react";

import { TransactionItem } from "@/components/TransactionItem";
import { useFinance } from "@/context/FinanceContext";
import { CATEGORY_LABELS } from "@/lib/constants";
import { formatDayHeading, formatMoney } from "@/lib/format";
import type { Transaction, TransactionType } from "@/lib/types";

interface MovementsViewProps {
  onAdd: () => void;
}

type Filter = "todos" | TransactionType;

const FILTERS: { id: Filter; label: string }[] = [
  { id: "todos", label: "Todos" },
  { id: "gasto", label: "Gastos" },
  { id: "ingreso", label: "Ingresos" },
];

function localDayKey(iso: string): string {
  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) return "sin-fecha";

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function MovementsView({ onAdd }: MovementsViewProps) {
  const { state, deleteTransaction } = useFinance();
  const [filter, setFilter] = useState<Filter>("todos");
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());

  const filtered = useMemo(() => {
    return [...state.transactions]
      .filter((transaction) => {
        if (filter !== "todos" && transaction.type !== filter) return false;

        if (!deferredQuery) return true;

        return (
          transaction.concept.toLowerCase().includes(deferredQuery) ||
          CATEGORY_LABELS[transaction.category]
            .toLowerCase()
            .includes(deferredQuery)
        );
      })
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  }, [state.transactions, filter, deferredQuery]);

  const groups = useMemo(() => {
    const map = new Map<string, Transaction[]>();

    for (const transaction of filtered) {
      const key = localDayKey(transaction.createdAt);
      const bucket = map.get(key);

      if (bucket) bucket.push(transaction);
      else map.set(key, [transaction]);
    }

    return [...map.entries()].map(([key, items]) => ({
      key,
      heading: formatDayHeading(items[0].createdAt),
      income: items
        .filter((item) => item.type === "ingreso")
        .reduce((sum, item) => sum + item.amount, 0),
      expenses: items
        .filter((item) => item.type === "gasto")
        .reduce((sum, item) => sum + item.amount, 0),
      items,
    }));
  }, [filtered]);

  const hasTransactions = state.transactions.length > 0;
  const hasFilters = filter !== "todos" || query.trim().length > 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Historial</p>
          <h1 className="mt-1 font-display text-[1.85rem] leading-tight tracking-tight text-ink sm:text-[2.35rem]">
            Movimientos
          </h1>
          <p className="mt-1 text-xs text-muted">
            {filtered.length} de {state.transactions.length} registros en este
            dispositivo
          </p>
        </div>
        <button type="button" onClick={onAdd} className="btn-primary">
          <Plus className="h-4 w-4" aria-hidden="true" />
          Registrar
        </button>
      </div>

      <div className="card p-3 sm:p-4">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <label htmlFor="movement-search" className="sr-only">
            Buscar movimientos
          </label>
          <input
            id="movement-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar por concepto o categoría"
            className="field pl-9 pr-10"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Limpiar búsqueda"
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-muted transition hover:bg-surface-2 hover:text-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div
          role="group"
          aria-label="Filtrar por tipo"
          className="mt-3 flex flex-wrap gap-1.5"
        >
          {FILTERS.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setFilter(option.id)}
              aria-pressed={filter === option.id}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                filter === option.id
                  ? "border-brand bg-brand text-on-brand"
                  : "border-line bg-surface text-muted hover:border-brand/40 hover:text-ink"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <section className="card overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div className="flex items-center gap-2">
            <ReceiptText className="h-4 w-4 text-muted" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-ink">Historial</h2>
          </div>
          <span className="rounded-full bg-surface-2 px-2.5 py-1 text-[11px] font-bold tabular-nums text-muted">
            {filtered.length}
          </span>
        </div>

        {groups.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-12 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-2 text-muted">
              <ReceiptText className="h-6 w-6" aria-hidden="true" />
            </span>
            <p className="mt-3 text-sm font-semibold text-ink">
              {hasTransactions ? "Sin resultados" : "Aún no hay movimientos"}
            </p>
            <p className="mt-1 max-w-xs text-xs leading-5 text-muted">
              {hasTransactions
                ? "Prueba con otro concepto, categoría o filtro."
                : "Registra tu primer gasto o ingreso y aparecerá en este historial."}
            </p>
            {hasFilters ? (
              <button
                type="button"
                onClick={() => {
                  setFilter("todos");
                  setQuery("");
                }}
                className="btn-ghost mt-4"
              >
                Limpiar filtros
              </button>
            ) : (
              <button type="button" onClick={onAdd} className="btn-primary mt-4">
                <Plus className="h-4 w-4" aria-hidden="true" />
                Registrar movimiento
              </button>
            )}
          </div>
        ) : (
          groups.map((group) => (
            <div key={group.key}>
              <div className="flex items-center justify-between gap-2 bg-surface-2/50 px-5 py-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                  {group.heading}
                </p>
                <p className="text-[11px] font-semibold tabular-nums text-muted">
                  {group.income > 0 ? (
                    <span className="text-brand">+{formatMoney(group.income)}</span>
                  ) : null}
                  {group.income > 0 && group.expenses > 0 ? (
                    <span aria-hidden="true"> · </span>
                  ) : null}
                  {group.expenses > 0 ? (
                    <span className="text-clay">−{formatMoney(group.expenses)}</span>
                  ) : null}
                </p>
              </div>
              <ul className="divide-y divide-line px-5">
                {group.items.map((transaction) => (
                  <TransactionItem
                    key={transaction.id}
                    transaction={transaction}
                    onDelete={deleteTransaction}
                  />
                ))}
              </ul>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
