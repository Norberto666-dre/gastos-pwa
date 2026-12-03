import {
  Backpack,
  Bus,
  CircleEllipsis,
  Copy,
  UtensilsCrossed,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import type { Category } from "./types";

export const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  transporte: Bus,
  alimentos: UtensilsCrossed,
  copias: Copy,
  materiales: Backpack,
  salario: Wallet,
  otros: CircleEllipsis,
};

export const CATEGORY_SHORT_LABELS: Record<Category, string> = {
  transporte: "Transporte",
  alimentos: "Alimentos",
  copias: "Copias",
  materiales: "Materiales",
  salario: "Mesada",
  otros: "Otros",
};

export const CATEGORY_COLORS: Record<Category, string> = {
  transporte: "var(--chart-3)",
  alimentos: "var(--chart-2)",
  copias: "var(--chart-5)",
  materiales: "var(--chart-4)",
  salario: "var(--chart-1)",
  otros: "var(--chart-6)",
};
