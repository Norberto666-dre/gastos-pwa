"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  ArrowDownLeft,
  ArrowUpRight,
  Award,
  CalendarClock,
  Plus,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

import { CategoryDonut } from "@/components/charts/CategoryDonut";
import { DailyBars } from "@/components/charts/DailyBars";
import { TopCategories } from "@/components/charts/TopCategories";
import { useFinance } from "@/context/FinanceContext";
import { getExpenseBreakdown, getSpendingInsights } from "@/lib/analytics";
import { formatMoney, formatPercent } from "@/lib/format";

interface AnalyticsViewProps {
  onAdd: () => void;
}

export function AnalyticsView({ onAdd }: AnalyticsViewProps) {
  const { state, summary } = useFinance();
  const [days, setDays] = useState<7 | 30>(7);
  const breakdown = useMemo(
    () => getExpenseBreakdown(state.transactions),
    [state.transactions],
  );
  const insights = useMemo(
    () => getSpendingInsights(state.transactions, summary),
    [state.transactions, summary],
  );
  const hasTransactions = state.transactions.length > 0;
  const maxFlow = Math.max(summary.totalIncome, summary.totalExpenses, 1);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Lectura de datos</p>
          <h1 className="mt-1 font-display text-[1.85rem] leading-tight tracking-tight text-ink sm:text-[2.35rem]">
            Análisis
          </h1>
          <p className="mt-1 text-xs text-muted">
            Patrones calculados en tu dispositivo, sin enviar nada.
          </p>
        </div>
        <div
          role="group"
          aria-label="Rango de tiempo"
          className="flex rounded-full border border-line bg-surface p-1"
        >
          {([7, 30] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setDays(option)}
              aria-pressed={days === option}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                days === option
                  ? "bg-brand text-on-brand"
                  : "text-muted hover:text-ink"
              }`}
            >
              {option} días
            </button>
          ))}
        </div>
      </div>

      {!hasTransactions ? (
        <div className="card flex flex-col items-center gap-3 p-6 text-center sm:flex-row sm:text-left">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-soft text-amber">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-ink">
              Tus gráficas están esperando datos
            </p>
            <p className="mt-0.5 text-xs leading-5 text-muted">
              Registra un par de movimientos para descubrir tu ritmo y tus
              categorías más fuertes.
            </p>
          </div>
          <button type="button" onClick={onAdd} className="btn-primary shrink-0">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Registrar
          </button>
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          icon={Activity}
          label="Promedio diario"
          value={formatMoney(insights.dailyAverage)}
          hint="Últimos 30 días"
          tone="brand"
        />
        <StatCard
          icon={CalendarClock}
          label="Presupuesto rinde"
          value={
            insights.daysLeft === null
              ? "Sin datos"
              : `${insights.daysLeft} ${insights.daysLeft === 1 ? "día" : "días"}`
          }
          hint="Al ritmo actual"
          tone="amber"
        />
        <StatCard
          icon={Award}
          label="Categoría fuerte"
          value={insights.topCategory?.label ?? "—"}
          hint={
            insights.topCategory
              ? `${formatPercent(insights.topCategory.share)}% del gasto`
              : "Sin gastos aún"
          }
          tone="clay"
        />
      </div>

      <section className="card p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="eyebrow">Flujo diario</p>
            <h2 className="font-display text-lg font-semibold text-ink">
              {days === 7 ? "Tu semana" : "Tus últimos 30 días"}
            </h2>
          </div>
        </div>
        <div className="mt-4">
          <DailyBars
            transactions={state.transactions}
            days={days}
            showMetricToggle
          />
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-12 xl:gap-5">
        <section className="card chart-card p-5 xl:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="eyebrow">Reparto</p>
              <h2 className="font-display text-lg font-semibold text-ink">
                Gastos por categoría
              </h2>
            </div>
          </div>
          <div className="mt-4">
            <CategoryDonut transactions={state.transactions} />
          </div>
        </section>

        <section className="card p-5 xl:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="eyebrow">Ranking</p>
              <h2 className="font-display text-lg font-semibold text-ink">
                Categorías más fuertes
              </h2>
            </div>
          </div>
          <div className="mt-4">
            <TopCategories slices={breakdown} />
          </div>
        </section>
      </div>

      <section className="card p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="eyebrow">Balance</p>
            <h2 className="font-display text-lg font-semibold text-ink">
              Ingresos vs egresos
            </h2>
          </div>
          <span
            className={`rounded-full px-2.5 py-1 text-[10px] font-bold tabular-nums ${
              summary.balance >= 0
                ? "bg-brand-soft text-brand"
                : "bg-clay-soft text-clay"
            }`}
          >
            {summary.balance >= 0 ? "Superávit " : "Déficit "}
            {formatMoney(Math.abs(summary.balance))}
          </span>
        </div>

        <div className="mt-4 space-y-3">
          <FlowRow
            icon={ArrowUpRight}
            label="Ingresos"
            value={summary.totalIncome}
            percent={(summary.totalIncome / maxFlow) * 100}
            color="bg-brand"
          />
          <FlowRow
            icon={ArrowDownLeft}
            label="Egresos"
            value={summary.totalExpenses}
            percent={(summary.totalExpenses / maxFlow) * 100}
            color="bg-clay"
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-3 text-xs">
          <div>
            <p className="text-muted">Ticket promedio</p>
            <p className="mt-0.5 font-display text-lg font-semibold tabular-nums text-ink">
              {formatMoney(insights.averageTicket)}
            </p>
          </div>
          <div>
            <p className="text-muted">Gastos registrados</p>
            <p className="mt-0.5 font-display text-lg font-semibold tabular-nums text-ink">
              {insights.expenseCount}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  hint: string;
  tone: "brand" | "amber" | "clay";
}

const TONE_STYLES = {
  brand: "bg-brand-soft text-brand",
  amber: "bg-amber-soft text-amber",
  clay: "bg-clay-soft text-clay",
} as const;

function StatCard({ icon: Icon, label, value, hint, tone }: StatCardProps) {
  return (
    <div className="card flex items-start gap-3 p-4">
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${TONE_STYLES[tone]}`}
      >
        <Icon className="h-4.5 w-4.5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted">
          {label}
        </p>
        <p className="mt-0.5 truncate font-display text-xl font-semibold tabular-nums text-ink">
          {value}
        </p>
        <p className="mt-0.5 text-[10px] leading-4 text-muted">{hint}</p>
      </div>
    </div>
  );
}

interface FlowRowProps {
  icon: LucideIcon;
  label: string;
  value: number;
  percent: number;
  color: string;
}

function FlowRow({ icon: Icon, label, value, percent, color }: FlowRowProps) {
  return (
    <div>
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="flex items-center gap-1.5 font-semibold text-ink">
          <Icon className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
          {label}
        </span>
        <span className="font-bold tabular-nums text-ink">
          {formatMoney(value)}
        </span>
      </div>
      <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-surface-2">
        <div
          className={`h-full rounded-full transition-[width] duration-700 ease-out ${color}`}
          style={{ width: `${Math.max(percent, value > 0 ? 4 : 0)}%` }}
        />
      </div>
    </div>
  );
}
