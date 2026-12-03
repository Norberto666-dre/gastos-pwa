import {
  ALERT_THRESHOLD,
  ALL_CATEGORIES,
  DEFAULT_BUDGET,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
} from "./constants";
import type {
  Category,
  FinanceState,
  FinanceSummary,
  Transaction,
  TransactionInputErrors,
  TransactionType,
} from "./types";

const roundMoney = (value: number) => Math.round(value * 100) / 100;
const toCents = (value: number) => Math.round(value * 100);
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

export function isCategoryValidForType(
  category: Category,
  type: TransactionType,
): boolean {
  const categories = type === "ingreso" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return categories.some((option) => option.value === category);
}

export function calculateSummary(
  transactions: Transaction[],
  budget: number,
): FinanceSummary {
  let incomeCents = 0;
  let expenseCents = 0;

  for (const transaction of transactions) {
    if (!Number.isFinite(transaction.amount) || transaction.amount <= 0) continue;

    const cents = toCents(transaction.amount);

    if (transaction.type === "ingreso") incomeCents += cents;
    else expenseCents += cents;
  }

  const safeBudget = Number.isFinite(budget) && budget >= 0 ? budget : 0;
  const budgetCents = toCents(safeBudget);
  const budgetUsedPercent =
    budgetCents > 0 ? (expenseCents / budgetCents) * 100 : 0;

  return {
    totalIncome: incomeCents / 100,
    totalExpenses: expenseCents / 100,
    balance: (incomeCents - expenseCents) / 100,
    budgetUsedPercent,
    remainingBudget: (budgetCents - expenseCents) / 100,
  };
}

export function validateTransactionInput(input: {
  concept: string;
  amount: string | number;
  type: TransactionType;
  category: Category;
}):
  | { valid: true; value: Omit<Transaction, "id" | "createdAt"> }
  | { valid: false; errors: TransactionInputErrors } {
  const errors: TransactionInputErrors = {};

  const concept = typeof input.concept === "string" ? input.concept.trim() : "";

  if (concept.length === 0) {
    errors.concept = "Escribe un concepto";
  } else if (concept.length > 60) {
    errors.concept = "El concepto no puede superar 60 caracteres";
  }

  const rawAmount =
    typeof input.amount === "string"
      ? input.amount.trim().replace(",", ".")
      : input.amount;
  const parsedAmount =
    typeof rawAmount === "string" ? Number(rawAmount) : rawAmount;

  let amount = 0;

  if (
    typeof parsedAmount !== "number" ||
    !Number.isFinite(parsedAmount) ||
    parsedAmount <= 0
  ) {
    errors.amount = "Ingresa un monto mayor a 0";
  } else {
    amount = roundMoney(parsedAmount);

    if (amount <= 0) {
      errors.amount = "Ingresa un monto mayor a 0";
    }
  }

  const type: TransactionType = input.type === "ingreso" ? "ingreso" : "gasto";

  if (!isCategoryValidForType(input.category, type)) {
    errors.category = "Selecciona una categoría válida";
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    value: {
      concept,
      amount,
      type,
      category: input.category,
    },
  };
}

export function getBudgetLevel(percent: number): "ok" | "warning" | "danger" {
  if (!Number.isFinite(percent) || percent < 60) return "ok";
  if (percent < ALERT_THRESHOLD) return "warning";

  return "danger";
}

export function shouldTriggerAlert(
  prevPercent: number,
  newPercent: number,
  alreadyAlerted: boolean,
): boolean {
  void prevPercent;

  return (
    Number.isFinite(newPercent) &&
    newPercent >= ALERT_THRESHOLD &&
    !alreadyAlerted
  );
}

function sanitizeTransaction(value: unknown): Transaction | null {
  if (!isRecord(value)) return null;

  const id = typeof value.id === "string" && value.id.length > 0 ? value.id : null;
  const rawConcept = typeof value.concept === "string" ? value.concept.trim() : "";
  const amount =
    typeof value.amount === "number" && Number.isFinite(value.amount)
      ? value.amount
      : null;
  const type =
    value.type === "ingreso" || value.type === "gasto" ? value.type : null;
  const category =
    typeof value.category === "string" &&
    (ALL_CATEGORIES as readonly string[]).includes(value.category)
      ? (value.category as Category)
      : null;
  const createdAt =
    typeof value.createdAt === "string" &&
    !Number.isNaN(Date.parse(value.createdAt))
      ? value.createdAt
      : null;

  if (
    !id ||
    !rawConcept ||
    amount === null ||
    amount <= 0 ||
    !type ||
    !category ||
    !createdAt ||
    !isCategoryValidForType(category, type)
  ) {
    return null;
  }

  return {
    id,
    concept: rawConcept.slice(0, 60),
    amount: roundMoney(amount),
    type,
    category,
    createdAt,
  };
}

export function sanitizeFinanceState(value: unknown): FinanceState {
  if (!isRecord(value)) {
    return { budget: DEFAULT_BUDGET, transactions: [], alertedThreshold: false };
  }

  const budget =
    typeof value.budget === "number" &&
    Number.isFinite(value.budget) &&
    value.budget >= 0
      ? roundMoney(value.budget)
      : DEFAULT_BUDGET;

  const transactions = Array.isArray(value.transactions)
    ? value.transactions
        .map(sanitizeTransaction)
        .filter((transaction): transaction is Transaction => transaction !== null)
    : [];

  return {
    budget,
    transactions,
    alertedThreshold:
      typeof value.alertedThreshold === "boolean"
        ? value.alertedThreshold
        : false,
  };
}
