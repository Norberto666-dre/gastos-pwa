import { describe, expect, it } from "vitest";

import {
  getBalanceSeries,
  getDailySeries,
  getExpenseBreakdown,
  getSpendingInsights,
} from "./analytics";
import { calculateSummary } from "./finance";
import type { Transaction } from "./types";

const NOW = new Date(2026, 11, 3, 12, 0, 0);

function localIso(year: number, month: number, day: number, hour = 10) {
  return new Date(year, month - 1, day, hour).toISOString();
}

function makeTransaction(overrides: Partial<Transaction>): Transaction {
  return {
    id: `tx-${Math.random().toString(36).slice(2)}`,
    concept: "Movimiento",
    amount: 10,
    type: "gasto",
    category: "otros",
    createdAt: localIso(2026, 12, 3),
    ...overrides,
  };
}

const TRANSACTIONS: Transaction[] = [
  makeTransaction({
    id: "transporte",
    concept: "Pasaje",
    amount: 100,
    category: "transporte",
    createdAt: localIso(2026, 12, 1),
  }),
  makeTransaction({
    id: "comida",
    concept: "Comida",
    amount: 50,
    category: "alimentos",
    createdAt: localIso(2026, 12, 2),
  }),
  makeTransaction({
    id: "ingreso",
    concept: "Mesada",
    amount: 500,
    type: "ingreso",
    category: "salario",
    createdAt: localIso(2026, 12, 2, 9),
  }),
  makeTransaction({
    id: "cafe",
    concept: "Café",
    amount: 25.5,
    category: "alimentos",
    createdAt: localIso(2026, 12, 3, 8),
  }),
  makeTransaction({
    id: "copias",
    concept: "Copias",
    amount: 24.5,
    category: "copias",
    createdAt: localIso(2026, 12, 3, 9),
  }),
];

describe("getExpenseBreakdown", () => {
  it("agrupa solo gastos y ordena de mayor a menor", () => {
    const breakdown = getExpenseBreakdown(TRANSACTIONS);

    expect(breakdown.map((slice) => slice.category)).toEqual([
      "transporte",
      "alimentos",
      "copias",
    ]);
    expect(breakdown[0]).toMatchObject({
      label: "Transporte",
      total: 100,
      count: 1,
    });
    expect(breakdown[1].total).toBe(75.5);
    expect(breakdown[1].count).toBe(2);
    expect(breakdown[1].share).toBeCloseTo(37.75, 2);
  });

  it("ignora montos inválidos y devuelve arreglo vacío sin gastos", () => {
    expect(
      getExpenseBreakdown([
        makeTransaction({ amount: -10 }),
        makeTransaction({ amount: Number.NaN }),
      ]),
    ).toEqual([]);
  });
});

describe("getDailySeries", () => {
  it("crea un punto por día y coloca los movimientos en su fecha local", () => {
    const series = getDailySeries(TRANSACTIONS, 3, NOW);

    expect(series).toHaveLength(3);
    expect(series.map((point) => point.day)).toEqual(["1", "2", "3"]);
    expect(series[0]).toMatchObject({ income: 0, expenses: 100, net: -100 });
    expect(series[1]).toMatchObject({ income: 500, expenses: 50, net: 450 });
    expect(series[2]).toMatchObject({ income: 0, expenses: 50, net: -50 });
  });

  it("excluye movimientos fuera de la ventana", () => {
    const series = getDailySeries(
      [
        makeTransaction({ amount: 999, createdAt: localIso(2026, 11, 1) }),
        makeTransaction({ amount: 10, createdAt: localIso(2026, 12, 3) }),
      ],
      7,
      NOW,
    );

    expect(series.reduce((total, point) => total + point.expenses, 0)).toBe(10);
  });
});

describe("getBalanceSeries", () => {
  it("acumula el saldo y termina en el balance total", () => {
    const series = getBalanceSeries(TRANSACTIONS, 3, NOW);

    expect(series.map((point) => point.value)).toEqual([-100, 350, 300]);
    expect(series.at(-1)?.value).toBe(
      calculateSummary(TRANSACTIONS, 2000).balance,
    );
  });

  it("incluye el saldo previo a la ventana", () => {
    const series = getBalanceSeries(
      [
        makeTransaction({
          amount: 200,
          type: "ingreso",
          category: "salario",
          createdAt: localIso(2026, 10, 1),
        }),
        ...TRANSACTIONS,
      ],
      3,
      NOW,
    );

    expect(series[0].value).toBe(100);
    expect(series.at(-1)?.value).toBe(500);
  });
});

describe("getSpendingInsights", () => {
  it("calcula promedio diario, días restantes y tasa de ahorro", () => {
    const summary = calculateSummary(TRANSACTIONS, 2000);
    const insights = getSpendingInsights(TRANSACTIONS, summary, NOW);

    expect(insights.dailyAverage).toBeCloseTo(66.67, 2);
    expect(insights.daysLeft).toBe(27);
    expect(insights.savingsRate).toBe(60);
    expect(insights.averageTicket).toBe(50);
    expect(insights.expenseCount).toBe(4);
    expect(insights.topCategory?.category).toBe("transporte");
  });

  it("no inventa promedio cuando no hay gastos", () => {
    const empty: Transaction[] = [];
    const insights = getSpendingInsights(
      empty,
      calculateSummary(empty, 2000),
      NOW,
    );

    expect(insights.dailyAverage).toBe(0);
    expect(insights.daysLeft).toBeNull();
    expect(insights.topCategory).toBeNull();
  });

  it("marca cero días restantes cuando el presupuesto ya se agotó", () => {
    const summary = calculateSummary(TRANSACTIONS, 100);
    const insights = getSpendingInsights(TRANSACTIONS, summary, NOW);

    expect(insights.daysLeft).toBe(0);
  });
});
