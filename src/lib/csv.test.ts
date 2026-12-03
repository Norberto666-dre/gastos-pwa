import { describe, expect, it } from "vitest";

import { transactionsToCsv } from "./csv";
import type { Transaction } from "./types";

function makeTransaction(overrides: Partial<Transaction>): Transaction {
  return {
    id: "tx-1",
    concept: "Movimiento",
    amount: 10,
    type: "gasto",
    category: "otros",
    createdAt: new Date(2026, 11, 3, 10).toISOString(),
    ...overrides,
  };
}

describe("transactionsToCsv", () => {
  it("incluye BOM, encabezados y filas ordenadas por fecha", () => {
    const csv = transactionsToCsv([
      makeTransaction({
        id: "old",
        concept: "Pasaje",
        amount: 12.5,
        category: "transporte",
        createdAt: new Date(2026, 11, 1, 9).toISOString(),
      }),
      makeTransaction({
        id: "new",
        concept: "Mesada",
        amount: 500,
        type: "ingreso",
        category: "salario",
        createdAt: new Date(2026, 11, 3, 9).toISOString(),
      }),
    ]);
    const lines = csv.replace("\uFEFF", "").split("\r\n");

    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(lines[0]).toBe("Fecha,Concepto,Tipo,Categoría,Monto (MXN)");
    expect(lines[1]).toContain("Mesada,Ingreso,Mesada / Salario,500.00");
    expect(lines[2]).toContain("Pasaje,Gasto,Transporte,12.50");
  });

  it("escapa comas, comillas y saltos de línea", () => {
    const csv = transactionsToCsv([
      makeTransaction({
        concept: 'Café "La esquina", centro',
        amount: 35,
      }),
    ]);

    expect(csv).toContain('"Café ""La esquina"", centro"');
  });
});
