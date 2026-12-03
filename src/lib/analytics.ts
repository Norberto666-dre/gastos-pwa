import { CATEGORY_LABELS } from "./constants";
import type {
  Category,
  FinanceSummary,
  Transaction,
} from "./types";

const DAY_MS = 86_400_000;

const toCents = (value: number) => Math.round(value * 100);
const fromCents = (value: number) => value / 100;
const round = (value: number) => Math.round(value * 100) / 100;

export interface CategorySlice {
  category: Category;
  label: string;
  total: number;
  count: number;
  share: number;
}

export interface DailyPoint {
  key: string;
  date: Date;
  weekday: string;
  day: string;
  fullLabel: string;
  income: number;
  expenses: number;
  net: number;
}

export interface BalancePoint {
  key: string;
  label: string;
  value: number;
}

export interface SpendingInsights {
  dailyAverage: number;
  daysLeft: number | null;
  savingsRate: number;
  averageTicket: number;
  topCategory: CategorySlice | null;
  expenseCount: number;
}

function startOfDay(date: Date): Date {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);

  return copy;
}

function dayKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function parseDate(iso: string): Date | null {
  const date = new Date(iso);

  return Number.isNaN(date.getTime()) ? null : date;
}

export function getExpenseBreakdown(transactions: Transaction[]): CategorySlice[] {
  const totals = new Map<Category, { cents: number; count: number }>();
  let grandTotalCents = 0;

  for (const transaction of transactions) {
    if (
      transaction.type !== "gasto" ||
      !Number.isFinite(transaction.amount) ||
      transaction.amount <= 0
    ) {
      continue;
    }

    const cents = toCents(transaction.amount);
    const current = totals.get(transaction.category) ?? { cents: 0, count: 0 };

    current.cents += cents;
    current.count += 1;
    totals.set(transaction.category, current);
    grandTotalCents += cents;
  }

  return [...totals.entries()]
    .map(([category, value]) => ({
      category,
      label: CATEGORY_LABELS[category],
      total: fromCents(value.cents),
      count: value.count,
      share:
        grandTotalCents > 0 ? (value.cents / grandTotalCents) * 100 : 0,
    }))
    .sort((a, b) => b.total - a.total);
}

export function getDailySeries(
  transactions: Transaction[],
  days = 7,
  now: Date = new Date(),
): DailyPoint[] {
  const safeDays = Math.min(Math.max(Math.trunc(days), 1), 90);
  const end = startOfDay(now);
  const start = new Date(end);

  start.setDate(end.getDate() - (safeDays - 1));

  const buckets = new Map<string, { income: number; expenses: number }>();

  for (let index = 0; index < safeDays; index += 1) {
    const date = new Date(start);

    date.setDate(start.getDate() + index);
    buckets.set(dayKey(date), { income: 0, expenses: 0 });
  }

  for (const transaction of transactions) {
    const parsed = parseDate(transaction.createdAt);

    if (!parsed || !Number.isFinite(transaction.amount) || transaction.amount <= 0) {
      continue;
    }

    const date = startOfDay(parsed);

    if (date.getTime() < start.getTime() || date.getTime() > end.getTime()) {
      continue;
    }

    const bucket = buckets.get(dayKey(date));

    if (!bucket) continue;

    if (transaction.type === "ingreso") bucket.income += toCents(transaction.amount);
    else bucket.expenses += toCents(transaction.amount);
  }

  const weekdayFormatter = new Intl.DateTimeFormat("es-MX", {
    weekday: "short",
  });
  const dayFormatter = new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
  });
  const fullFormatter = new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "short",
  });

  return Array.from({ length: safeDays }, (_, index) => {
    const date = new Date(start);

    date.setDate(start.getDate() + index);
    const key = dayKey(date);
    const bucket = buckets.get(key) ?? { income: 0, expenses: 0 };

    return {
      key,
      date,
      weekday: weekdayFormatter.format(date).replace(".", ""),
      day: dayFormatter.format(date),
      fullLabel: fullFormatter.format(date).replace(".", ""),
      income: fromCents(bucket.income),
      expenses: fromCents(bucket.expenses),
      net: fromCents(bucket.income - bucket.expenses),
    };
  });
}

export function getBalanceSeries(
  transactions: Transaction[],
  days = 14,
  now: Date = new Date(),
): BalancePoint[] {
  const series = getDailySeries(transactions, days, now);
  const windowStart = series[0]?.date ?? startOfDay(now);
  let runningCents = 0;

  for (const transaction of transactions) {
    const parsed = parseDate(transaction.createdAt);

    if (!parsed || !Number.isFinite(transaction.amount) || transaction.amount <= 0) {
      continue;
    }

    if (startOfDay(parsed).getTime() < windowStart.getTime()) {
      const cents = toCents(transaction.amount);

      runningCents += transaction.type === "ingreso" ? cents : -cents;
    }
  }

  return series.map((point) => {
    runningCents += toCents(point.net);

    return {
      key: point.key,
      label: point.fullLabel,
      value: fromCents(runningCents),
    };
  });
}

export function getSpendingInsights(
  transactions: Transaction[],
  summary: FinanceSummary,
  now: Date = new Date(),
): SpendingInsights {
  const series = getDailySeries(transactions, 30, now);
  const expensesInWindow = series.reduce(
    (total, point) => total + point.expenses,
    0,
  );
  const today = startOfDay(now);
  const datedTransactions = transactions
    .map((transaction) => parseDate(transaction.createdAt))
    .filter((date): date is Date => date !== null);
  const firstDate = datedTransactions.length
    ? new Date(Math.min(...datedTransactions.map((date) => date.getTime())))
    : null;
  const spanDays = firstDate
    ? Math.min(
        30,
        Math.max(1, Math.round((today.getTime() - startOfDay(firstDate).getTime()) / DAY_MS) + 1),
      )
    : 0;
  const dailyAverage = spanDays > 0 ? expensesInWindow / spanDays : 0;
  const remaining = round(summary.remainingBudget);
  const daysLeft =
    dailyAverage > 0
      ? remaining <= 0
        ? 0
        : Math.floor(remaining / dailyAverage + 1e-6)
      : null;
  const savingsRate =
    summary.totalIncome > 0
      ? (summary.balance / summary.totalIncome) * 100
      : 0;
  const expenseTransactions = transactions.filter(
    (transaction) =>
      transaction.type === "gasto" &&
      Number.isFinite(transaction.amount) &&
      transaction.amount > 0,
  );
  const expenseTotal = expenseTransactions.reduce(
    (total, transaction) => total + toCents(transaction.amount),
    0,
  );

  return {
    dailyAverage: round(dailyAverage),
    daysLeft,
    savingsRate: round(savingsRate),
    averageTicket:
      expenseTransactions.length > 0
        ? fromCents(Math.round(expenseTotal / expenseTransactions.length))
        : 0,
    topCategory: getExpenseBreakdown(transactions)[0] ?? null,
    expenseCount: expenseTransactions.length,
  };
}
