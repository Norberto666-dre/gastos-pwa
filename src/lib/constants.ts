import type { Category, FinanceState, TransactionType } from "./types";

export const STORAGE_KEY = "gastos-pwa:v1";
export const ALERT_THRESHOLD = 80;
export const TOAST_DURATION_MS = 3000;
export const DEFAULT_BUDGET = 2000;
export const CURRENCY = "MXN";

export const APP_TITLE = "Mi Cartera";
export const MANIFEST_NAME = "Gestión de Gastos";
export const MANIFEST_SHORT_NAME = "Mis Gastos";

export const EXPENSE_CATEGORIES = [
  { value: "transporte", label: "Transporte" },
  { value: "alimentos", label: "Alimentos" },
  { value: "copias", label: "Copias" },
  { value: "materiales", label: "Materiales escolares" },
  { value: "otros", label: "Otros" },
] as const satisfies readonly { value: Category; label: string }[];

export const INCOME_CATEGORIES = [
  { value: "salario", label: "Mesada / Salario" },
  { value: "otros", label: "Otros ingresos" },
] as const satisfies readonly { value: Category; label: string }[];

export const ALL_CATEGORIES = [
  "transporte",
  "alimentos",
  "copias",
  "materiales",
  "salario",
  "otros",
] as const satisfies readonly Category[];

export const CATEGORY_LABELS: Record<Category, string> = {
  transporte: "Transporte",
  alimentos: "Alimentos",
  copias: "Copias",
  materiales: "Materiales escolares",
  salario: "Mesada / Salario",
  otros: "Otros",
};

export const TRANSACTION_TYPE_LABELS: Record<TransactionType, string> = {
  ingreso: "Ingreso",
  gasto: "Gasto",
};

export const INITIAL_FINANCE_STATE: FinanceState = {
  budget: DEFAULT_BUDGET,
  transactions: [],
  alertedThreshold: false,
};
