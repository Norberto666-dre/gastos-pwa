"use client";

import { useMemo } from "react";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  ChevronRight,
  PiggyBank,
  Plus,
  ReceiptText,
  Sparkles,
  TrendingUp,
} from "lucide-react";

import { BalanceSparkline } from "@/components/charts/BalanceSparkline";
import { BudgetRing } from "@/components/charts/BudgetRing";
import { CategoryDonut } from "@/components/charts/CategoryDonut";
import { DailyBars } from "@/components/charts/DailyBars";
import { TransactionItem } from "@/components/TransactionItem";
import { useFinance } from "@/context/FinanceContext";
import { getSpendingInsights } from "@/lib/analytics";
import { formatMoney, formatPercent } from "@/lib/format";
import { getBudgetLevel } from "@/lib/finance";
import { useAnimatedNumber } from "@/hooks/useAnimatedNumber";
import type { ViewId } from "@/lib/types";

interface OverviewViewProps {
  onAdd: () => void;
  onNavigate: (view: ViewId) => void;
}

const LEVEL_LABEL = {
  ok: "Con margen",
  warning: "Cuidado",
  danger: "Al límite",
} as const;

function getGreeting(hour: number) {
  if (hour < 12) return "Buenos días";
  if (hour < 19) return "Buenas tardes";

  return "Buenas noches";
}

export function OverviewView({ onAdd, onNavigate }: OverviewViewProps) {
  const { state, summary, deleteTransaction } = useFinance();
  const animatedBalance = useAnimatedNumber(summary.balance);
  const insights = useMemo(
    () => getSpendingInsights(state.transactions, summary),
    [state.transactions, summary],
  );
  const recent = useMemo(
    () =>
      [...state.transactions]
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
        .slice(0, 4),
    [state.transactions],
  );
  const level = getBudgetLevel(summary.budgetUsedPercent);
  const now = new Date();
  const greeting = getGreeting(now.getHours());
  const dateLabel =
    new Intl.DateTimeFormat("es-MX", {
      weekday: "long",
      day: "numeric",
      month: "long",
    }).format(now);
  const capitalizedDate =
    dateLabel.charAt(0).toUpperCase() + dateLabel.slice(1);
  const savingsRate = insights.savingsRate;

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="eyebrow">
            {greeting} · {capitalizedDate}
          </p>
          <h1 className="mt-1 font-display text-[1.85rem] leading-[1.1] tracking-tight text-ink sm:text-[2.35rem]">
            Tu cartera, <span className="text-brand">cuenta por cuenta</span>
          </h1>
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="btn-primary hidden shrink-0 sm:inline-flex"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Nuevo movimiento
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-12 xl:gap-5">
        <section className="hero-card relative overflow-hidden rounded-card p-5 sm:p-6 md:col-span-2 xl:col-span-8">
          <div className="relative z-10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#b9d3c7]">
                Saldo disponible
              </p>
              <span
                className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-bold tabular-nums ${
                  savingsRate >= 0
                    ? "border-[#f0c56a]/30 bg-[#f0c56a]/12 text-[#f3d597]"
                    : "border-[#e28168]/35 bg-[#e28168]/15 text-[#f3b4a4]"
                }`}
              >
                {savingsRate >= 0 ? "Ahorro " : "Déficit "}
                {formatPercent(Math.abs(savingsRate))}%
              </span>
            </div>
            <p
              aria-hidden="true"
              className="mt-2 truncate font-display text-[clamp(2.4rem,6.2vw,3.6rem)] font-semibold leading-none tracking-tight text-[#f8f3e4] tabular-nums"
            >
              {formatMoney(animatedBalance)}
            </p>
            <span className="sr-only">
              Saldo disponible: {formatMoney(summary.balance)}
            </span>
            <p className="mt-2 text-xs text-[#a9c4b6]">
              Ingresos menos egresos de todos tus movimientos
            </p>

            <div className="mt-5 grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2">
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#b9d3c7]">
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  Ingresos
                </p>
                <p className="mt-1 truncate font-display text-lg font-semibold text-[#eaf6ee] tabular-nums">
                  {formatMoney(summary.totalIncome)}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2">
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#b9d3c7]">
                  <ArrowDownLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Egresos
                </p>
                <p className="mt-1 truncate font-display text-lg font-semibold text-[#f8e3d7] tabular-nums">
                  {formatMoney(summary.totalExpenses)}
                </p>
              </div>
            </div>

            <div className="mt-4">
              <BalanceSparkline transactions={state.transactions} />
            </div>
          </div>
        </section>

        <section className="card chart-card flex flex-col p-5 xl:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="eyebrow">Presupuesto</p>
              <h2 className="font-display text-lg font-semibold text-ink">
                Tu límite
              </h2>
            </div>
            <span
              className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                level === "ok"
                  ? "bg-brand-soft text-brand"
                  : level === "warning"
                    ? "bg-amber-soft text-amber"
                    : "bg-clay-soft text-clay"
              }`}
            >
              {LEVEL_LABEL[level]}
            </span>
          </div>

          <div className="mt-4 flex flex-1 items-center">
            <BudgetRing
              percent={summary.budgetUsedPercent}
              spent={summary.totalExpenses}
              budget={state.budget}
            />
          </div>

          <button
            type="button"
            onClick={() => onNavigate("ajustes")}
            className="btn-ghost mt-4 w-full"
          >
            Ajustar límite
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </section>

        <section className="card chart-card p-5 xl:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="eyebrow">Distribución</p>
              <h2 className="font-display text-lg font-semibold text-ink">
                ¿En qué se va?
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("analisis")}
              className="flex items-center gap-1 text-xs font-bold text-brand"
            >
              Análisis
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <div className="mt-4">
            <CategoryDonut transactions={state.transactions} />
          </div>
        </section>

        <section className="card p-5 md:col-span-2 xl:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="eyebrow">Ritmo</p>
              <h2 className="font-display text-lg font-semibold text-ink">
                Últimos 7 días
              </h2>
            </div>
            <TrendingUp className="h-4 w-4 text-amber" aria-hidden="true" />
          </div>
          <div className="mt-3">
            <DailyBars transactions={state.transactions} days={7} />
          </div>
        </section>

        <section className="card overflow-hidden md:col-span-2 xl:col-span-8">
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
            <div>
              <p className="eyebrow">Historial</p>
              <h2 className="font-display text-lg font-semibold text-ink">
                Últimos movimientos
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("movimientos")}
              className="flex items-center gap-1 text-xs font-bold text-brand"
            >
              Ver todos
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {recent.length > 0 ? (
            <ul className="divide-y divide-line px-5">
              {recent.map((transaction) => (
                <TransactionItem
                  key={transaction.id}
                  transaction={transaction}
                  onDelete={deleteTransaction}
                />
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-center px-5 py-10 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-2 text-muted">
                <ReceiptText className="h-6 w-6" aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-semibold text-ink">
                Tu historial está en blanco
              </p>
              <p className="mt-1 max-w-xs text-xs leading-5 text-muted">
                Registra tu primer gasto o ingreso y empieza a ver tus patrones.
              </p>
              <button
                type="button"
                onClick={onAdd}
                className="btn-primary mt-4"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Registrar movimiento
              </button>
            </div>
          )}
        </section>

        <div className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-3 md:col-span-2 xl:col-span-4 xl:grid-cols-1">
          <InsightCard
            icon={Sparkles}
            label="Promedio diario"
            value={formatMoney(insights.dailyAverage)}
            hint="En los últimos 30 días"
            tone="amber"
          />
          <InsightCard
            icon={CalendarClock}
            label="Te alcanza"
            value={
              insights.daysLeft === null
                ? "Sin datos"
                : `${insights.daysLeft} ${insights.daysLeft === 1 ? "día" : "días"}`
            }
            hint="Con tu ritmo de gasto"
            tone="brand"
          />
          <InsightCard
            icon={PiggyBank}
            label="Ahorro"
            value={`${formatPercent(Math.max(0, savingsRate))}%`}
            hint="De tus ingresos totales"
            tone="clay"
          />
        </div>
      </div>
    </div>
  );
}

interface InsightCardProps {
  icon: typeof Sparkles;
  label: string;
  value: string;
  hint: string;
  tone: "amber" | "brand" | "clay";
}

const TONE_STYLES = {
  amber: "bg-amber-soft text-amber",
  brand: "bg-brand-soft text-brand",
  clay: "bg-clay-soft text-clay",
} as const;

function InsightCard({
  icon: Icon,
  label,
  value,
  hint,
  tone,
}: InsightCardProps) {
  return (
    <div className="card p-3.5 sm:p-4">
      <span
        className={`flex h-8 w-8 items-center justify-center rounded-lg ${TONE_STYLES[tone]}`}
      >
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <p className="mt-2.5 text-[10px] font-bold uppercase tracking-[0.1em] text-muted">
        {label}
      </p>
      <p className="mt-0.5 truncate font-display text-lg font-semibold tabular-nums text-ink sm:text-xl">
        {value}
      </p>
      <p className="mt-0.5 hidden text-[10px] leading-4 text-muted sm:block">
        {hint}
      </p>
    </div>
  );
}
