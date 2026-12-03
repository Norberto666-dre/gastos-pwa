import { CURRENCY } from "./constants";

export const formatMoney = (value: number) => {
  const safeValue = Number.isFinite(value) ? value : 0;

  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: CURRENCY,
  }).format(safeValue);
};

export const formatDate = (iso: string) => {
  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) return "Fecha no disponible";

  return new Intl.DateTimeFormat("es-MX", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
};

export const formatPercent = (value: number) => {
  const safeValue = Number.isFinite(value) ? value : 0;

  return new Intl.NumberFormat("es-MX", {
    maximumFractionDigits: 1,
  }).format(Math.max(0, safeValue));
};
