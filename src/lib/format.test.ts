import { describe, expect, it } from "vitest";

import {
  formatDate,
  formatDayHeading,
  formatMoney,
  formatMoneyShort,
  formatPercent,
  formatTime,
} from "./format";
import { getBudgetAlertContent } from "./notifications";

describe("formatMoney", () => {
  it("formatea pesos mexicanos", () => {
    expect(formatMoney(2000)).toContain("2,000.00");
    expect(formatMoney(-125.5)).toContain("125.50");
  });

  it("no rompe con valores no finitos", () => {
    expect(formatMoney(Number.NaN)).toContain("0.00");
  });
});

describe("formatPercent", () => {
  it("limita a un decimal y evita negativos", () => {
    expect(formatPercent(80.46)).toBe("80.5");
    expect(formatPercent(-4)).toBe("0");
  });
});

describe("formatMoneyShort", () => {
  it("formatea sin decimales", () => {
    expect(formatMoneyShort(1600)).toContain("1,600");
    expect(formatMoneyShort(1600)).not.toContain(".00");
  });
});

describe("formatDate", () => {
  it("devuelve un texto seguro si la fecha es inválida", () => {
    expect(formatDate("no-es-fecha")).toBe("Fecha no disponible");
  });
});

describe("formatTime", () => {
  it("devuelve una hora legible y vacío si es inválida", () => {
    const iso = new Date(2026, 11, 3, 15, 30).toISOString();

    expect(formatTime(iso)).toMatch(/3:30|15:30/);
    expect(formatTime("no-es-fecha")).toBe("");
  });
});

describe("formatDayHeading", () => {
  const now = new Date(2026, 11, 3, 12);

  it("nombra Hoy y Ayer", () => {
    expect(formatDayHeading(new Date(2026, 11, 3, 8).toISOString(), now)).toBe(
      "Hoy",
    );
    expect(formatDayHeading(new Date(2026, 11, 2, 8).toISOString(), now)).toBe(
      "Ayer",
    );
  });

  it("usa una fecha larga para días anteriores", () => {
    expect(
      formatDayHeading(new Date(2026, 11, 1, 8).toISOString(), now),
    ).toMatch(/martes|1/i);
  });
});

describe("getBudgetAlertContent", () => {
  it("describe el consumo cuando está por debajo del 100%", () => {
    const content = getBudgetAlertContent(80, 1600, 2000);

    expect(content.title).toContain("Presupuesto al límite");
    expect(content.body).toContain("80%");
    expect(content.body).toContain("Te quedan $400.00");
  });

  it("describe el exceso cuando se supera el presupuesto", () => {
    const content = getBudgetAlertContent(110, 2200, 2000);

    expect(content.title).toContain("Presupuesto superado");
    expect(content.body).toContain("Has superado tu presupuesto por $200.00");
  });
});
