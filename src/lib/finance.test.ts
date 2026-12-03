import { describe, expect, it } from "vitest";

import {
  calculateSummary,
  getBudgetLevel,
  sanitizeFinanceState,
  shouldTriggerAlert,
  validateTransactionInput,
} from "./finance";
import type { Transaction } from "./types";

function makeTransaction(
  overrides: Partial<Transaction> = {},
): Transaction {
  return {
    id: `tx-${Math.random().toString(36).slice(2)}`,
    concept: "Prueba",
    amount: 10,
    type: "gasto",
    category: "otros",
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}

describe("calculateSummary", () => {
  it("devuelve ceros con una cartera vacía", () => {
    const summary = calculateSummary([], 2000);

    expect(summary).toEqual({
      totalIncome: 0,
      totalExpenses: 0,
      balance: 0,
      budgetUsedPercent: 0,
      remainingBudget: 2000,
    });
  });

  it("suma ingresos y egresos y calcula el porcentaje", () => {
    const summary = calculateSummary(
      [
        makeTransaction({ type: "ingreso", category: "salario", amount: 100.5 }),
        makeTransaction({ amount: 50.25 }),
        makeTransaction({ amount: 25 }),
      ],
      2000,
    );

    expect(summary.totalIncome).toBe(100.5);
    expect(summary.totalExpenses).toBe(75.25);
    expect(summary.balance).toBe(25.25);
    expect(summary.budgetUsedPercent).toBeCloseTo(3.7625, 6);
    expect(summary.remainingBudget).toBe(1924.75);
  });

  it("calcula en centavos para evitar errores de punto flotante", () => {
    const summary = calculateSummary(
      [makeTransaction({ amount: 0.1 }), makeTransaction({ amount: 0.2 })],
      2000,
    );

    expect(summary.totalExpenses).toBe(0.3);
  });

  it("usa 0% cuando el presupuesto es cero", () => {
    const summary = calculateSummary([makeTransaction({ amount: 50 })], 0);

    expect(summary.budgetUsedPercent).toBe(0);
    expect(summary.remainingBudget).toBe(-50);
  });

  it("permite saldo negativo y porcentajes mayores a 100", () => {
    const summary = calculateSummary(
      [makeTransaction({ amount: 2500 })],
      2000,
    );

    expect(summary.balance).toBe(-2500);
    expect(summary.budgetUsedPercent).toBe(125);
    expect(summary.remainingBudget).toBe(-500);
  });
});

describe("validateTransactionInput", () => {
  it("normaliza el concepto y redondea el monto a dos decimales", () => {
    const result = validateTransactionInput({
      concept: "  Pasaje al centro  ",
      amount: "10.999",
      type: "gasto",
      category: "transporte",
    });

    expect(result.valid).toBe(true);

    if (result.valid) {
      expect(result.value).toEqual({
        concept: "Pasaje al centro",
        amount: 11,
        type: "gasto",
        category: "transporte",
      });
    }
  });

  it("acepta montos con coma decimal", () => {
    const result = validateTransactionInput({
      concept: "Copias",
      amount: "12,505",
      type: "gasto",
      category: "copias",
    });

    expect(result.valid).toBe(true);

    if (result.valid) expect(result.value.amount).toBe(12.51);
  });

  it("rechaza un concepto vacío", () => {
    const result = validateTransactionInput({
      concept: "   ",
      amount: "10",
      type: "gasto",
      category: "otros",
    });

    expect(result).toEqual({
      valid: false,
      errors: { concept: "Escribe un concepto" },
    });
  });

  it("rechaza conceptos de más de 60 caracteres", () => {
    const result = validateTransactionInput({
      concept: "a".repeat(61),
      amount: "10",
      type: "gasto",
      category: "otros",
    });

    expect(result.valid).toBe(false);

    if (!result.valid) {
      expect(result.errors.concept).toContain("60");
    }
  });

  it.each(["0", "-5", "", "abc", "Infinity"])(
    "rechaza el monto inválido %s",
    (amount) => {
      const result = validateTransactionInput({
        concept: "Prueba",
        amount,
        type: "gasto",
        category: "otros",
      });

      expect(result.valid).toBe(false);

      if (!result.valid) {
        expect(result.errors.amount).toBe("Ingresa un monto mayor a 0");
      }
    },
  );

  it("rechaza categorías que no corresponden al tipo", () => {
    const result = validateTransactionInput({
      concept: "Pago",
      amount: "100",
      type: "gasto",
      category: "salario",
    });

    expect(result.valid).toBe(false);

    if (!result.valid) {
      expect(result.errors.category).toBeDefined();
    }
  });

  it("acepta salario en un ingreso", () => {
    const result = validateTransactionInput({
      concept: "Mesada",
      amount: "500",
      type: "ingreso",
      category: "salario",
    });

    expect(result.valid).toBe(true);
  });
});

describe("getBudgetLevel", () => {
  it.each([
    [0, "ok"],
    [59.99, "ok"],
    [60, "warning"],
    [79.99, "warning"],
    [80, "danger"],
    [100, "danger"],
    [150, "danger"],
  ])("devuelve el nivel correcto para %s%%", (percent, level) => {
    expect(getBudgetLevel(percent)).toBe(level);
  });

  it("trata valores no finitos como ok", () => {
    expect(getBudgetLevel(Number.NaN)).toBe("ok");
  });
});

describe("shouldTriggerAlert", () => {
  it("se dispara al cruzar el 80% por primera vez", () => {
    expect(shouldTriggerAlert(79.99, 80, false)).toBe(true);
    expect(shouldTriggerAlert(50, 101, false)).toBe(true);
  });

  it("no se repite si ya se alertó", () => {
    expect(shouldTriggerAlert(90, 95, true)).toBe(false);
  });

  it("no se dispara por debajo del umbral", () => {
    expect(shouldTriggerAlert(10, 79.99, false)).toBe(false);
  });
});

describe("sanitizeFinanceState", () => {
  it("recupera el estado inicial si el valor no es un objeto", () => {
    expect(sanitizeFinanceState(null)).toEqual({
      budget: 2000,
      transactions: [],
      alertedThreshold: false,
    });
  });

  it("descarta transacciones inválidas y normaliza campos", () => {
    const state = sanitizeFinanceState({
      budget: 1500.555,
      alertedThreshold: "sí",
      transactions: [
        makeTransaction({
          id: "valida",
          concept: "  Comida  ",
          amount: 12.345,
          category: "alimentos",
        }),
        { ...makeTransaction(), amount: -5 },
        { ...makeTransaction(), category: "salario", type: "gasto" },
        "no es una transacción",
      ],
    });

    expect(state.budget).toBe(1500.56);
    expect(state.alertedThreshold).toBe(false);
    expect(state.transactions).toHaveLength(1);
    expect(state.transactions[0]).toMatchObject({
      id: "valida",
      concept: "Comida",
      amount: 12.35,
    });
  });
});
