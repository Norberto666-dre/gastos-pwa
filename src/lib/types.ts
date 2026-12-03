export type TransactionType = "ingreso" | "gasto";

export type Category =
  | "transporte"
  | "alimentos"
  | "copias"
  | "materiales"
  | "salario"
  | "otros";

export interface Transaction {
  id: string;
  concept: string;
  amount: number;
  type: TransactionType;
  category: Category;
  createdAt: string;
}

export interface FinanceState {
  budget: number;
  transactions: Transaction[];
  alertedThreshold: boolean;
}

export interface FinanceSummary {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  budgetUsedPercent: number;
  remainingBudget: number;
}

export type ToastVariant = "success" | "warning" | "danger" | "info";

export interface ToastItem {
  id: string;
  message: string;
  variant: ToastVariant;
  leaving?: boolean;
}

export interface NewTransactionInput {
  concept: string;
  amount: string | number;
  type: TransactionType;
  category: Category;
}

export type TransactionField = "concept" | "amount" | "category";

export type TransactionInputErrors = Partial<Record<TransactionField, string>>;

export type AddTransactionResult =
  | { ok: true }
  | { ok: false; errors: TransactionInputErrors };

export type UpdateBudgetResult =
  | { ok: true }
  | { ok: false; error: string };

export type NotificationPermissionState =
  | "unsupported"
  | "default"
  | "granted"
  | "denied";

export type ViewId = "resumen" | "movimientos" | "analisis" | "ajustes";
