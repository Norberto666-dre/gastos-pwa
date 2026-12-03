import { CURRENCY } from "./constants";

export const formatMoney = (value: number) => {
  const safeValue = Number.isFinite(value) ? value : 0;

  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: CURRENCY,
  }).format(safeValue);
};

export const formatMoneyShort = (value: number) => {
  const safeValue = Number.isFinite(value) ? value : 0;

  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: CURRENCY,
    maximumFractionDigits: 0,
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

export const formatTime = (iso: string) => {
  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("es-MX", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

export const formatDayHeading = (iso: string, now: Date = new Date()) => {
  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) return "Fecha no disponible";

  const startOf = (value: Date) => {
    const copy = new Date(value);

    copy.setHours(0, 0, 0, 0);

    return copy;
  };
  const diffDays = Math.round(
    (startOf(now).getTime() - startOf(date).getTime()) / 86_400_000,
  );

  if (diffDays === 0) return "Hoy";
  if (diffDays === 1) return "Ayer";

  return new Intl.DateTimeFormat("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "short",
  }).format(date);
};

export const formatPercent = (value: number) => {
  const safeValue = Number.isFinite(value) ? value : 0;

  return new Intl.NumberFormat("es-MX", {
    maximumFractionDigits: 1,
  }).format(Math.max(0, safeValue));
};
