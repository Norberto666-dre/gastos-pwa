import {
  ArrowLeftRight,
  LayoutDashboard,
  PieChart,
  Settings2,
  type LucideIcon,
} from "lucide-react";

import type { ViewId } from "@/lib/types";

export interface NavItem {
  id: ViewId;
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { id: "resumen", label: "Resumen", icon: LayoutDashboard },
  { id: "movimientos", label: "Movimientos", icon: ArrowLeftRight },
  { id: "analisis", label: "Análisis", icon: PieChart },
  { id: "ajustes", label: "Ajustes", icon: Settings2 },
];

export const VIEW_META: Record<ViewId, { title: string; subtitle: string }> = {
  resumen: {
    title: "Resumen",
    subtitle: "Tu foto financiera de hoy",
  },
  movimientos: {
    title: "Movimientos",
    subtitle: "Cada peso, en orden",
  },
  analisis: {
    title: "Análisis",
    subtitle: "Patrones y ritmo de gasto",
  },
  ajustes: {
    title: "Ajustes",
    subtitle: "Límite, alertas y datos",
  },
};
