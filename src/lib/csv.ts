import { CATEGORY_LABELS } from "./constants";
import type { Transaction } from "./types";

const HEADER = ["Fecha", "Concepto", "Tipo", "Categoría", "Monto (MXN)"];

function escapeCell(value: string): string {
  if (/[",;\r\n]/.test(value)) {
    return `"${value.replaceAll('"', '""')}"`;
  }

  return value;
}

export function transactionsToCsv(transactions: Transaction[]): string {
  const rows = [...transactions]
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .map((transaction) => {
      const parsed = new Date(transaction.createdAt);
      const date = Number.isNaN(parsed.getTime())
        ? transaction.createdAt
        : parsed.toISOString();

      return [
        date,
        transaction.concept,
        transaction.type === "ingreso" ? "Ingreso" : "Gasto",
        CATEGORY_LABELS[transaction.category],
        transaction.amount.toFixed(2),
      ];
    });

  return `\uFEFF${[HEADER, ...rows]
    .map((row) => row.map((cell) => escapeCell(String(cell))).join(","))
    .join("\r\n")}`;
}
