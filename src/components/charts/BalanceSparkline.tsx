"use client";

import { useId, useMemo } from "react";

import { getBalanceSeries } from "@/lib/analytics";
import { formatMoney } from "@/lib/format";
import type { Transaction } from "@/lib/types";

interface BalanceSparklineProps {
  transactions: Transaction[];
  days?: number;
}

const WIDTH = 360;
const HEIGHT = 96;
const PAD = 8;

export function BalanceSparkline({
  transactions,
  days = 14,
}: BalanceSparklineProps) {
  const gradientId = useId().replaceAll(":", "");
  const series = useMemo(
    () => getBalanceSeries(transactions, days),
    [transactions, days],
  );
  const values = series.map((point) => point.value);
  const rawMin = Math.min(...values, 0);
  const rawMax = Math.max(...values, 0);
  const span = rawMax - rawMin || 1;
  const min = rawMin - span * 0.08;
  const max = rawMax + span * 0.08;
  const range = max - min || 1;
  const points = series.map((point, index) => ({
    x:
      series.length > 1
        ? PAD + (index / (series.length - 1)) * (WIDTH - PAD * 2)
        : WIDTH / 2,
    y: PAD + (1 - (point.value - min) / range) * (HEIGHT - PAD * 2),
    value: point.value,
  }));
  const line = points.reduce((path, point, index) => {
    if (index === 0) return `M ${point.x.toFixed(2)} ${point.y.toFixed(2)}`;

    const previous = points[index - 1];
    const controlX = (previous.x + point.x) / 2;

    return `${path} C ${controlX.toFixed(2)} ${previous.y.toFixed(2)}, ${controlX.toFixed(2)} ${point.y.toFixed(2)}, ${point.x.toFixed(2)} ${point.y.toFixed(2)}`;
  }, "");
  const area = `${line} L ${points[points.length - 1]?.x ?? WIDTH} ${HEIGHT - PAD} L ${points[0]?.x ?? 0} ${HEIGHT - PAD} Z`;
  const zeroY =
    rawMin < 0 && rawMax > 0
      ? PAD + (1 - (0 - min) / range) * (HEIGHT - PAD * 2)
      : null;
  const first = values[0] ?? 0;
  const last = values[values.length - 1] ?? 0;
  const delta = last - first;
  const end = points[points.length - 1];

  return (
    <div>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="h-24 w-full overflow-visible"
        role="img"
        aria-label={`Saldo disponible en los últimos ${days} días: ${formatMoney(last)}. Variación: ${formatMoney(delta)}.`}
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f0c56a" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#f0c56a" stopOpacity="0" />
          </linearGradient>
        </defs>
        {zeroY !== null ? (
          <line
            x1={PAD}
            x2={WIDTH - PAD}
            y1={zeroY}
            y2={zeroY}
            stroke="rgb(246 242 230 / 0.24)"
            strokeDasharray="3 5"
          />
        ) : null}
        <path d={area} fill={`url(#${gradientId})`} />
        <path
          d={line}
          fill="none"
          stroke="#f0c56a"
          strokeWidth="2.5"
          strokeLinecap="round"
          pathLength={1}
          className="line-draw"
        />
        {end ? (
          <>
            <circle cx={end.x} cy={end.y} r="7" fill="#f0c56a" opacity="0.18" />
            <circle
              cx={end.x}
              cy={end.y}
              r="3.5"
              fill="#f6f2e6"
              stroke="#f0c56a"
              strokeWidth="2"
            />
          </>
        ) : null}
      </svg>
      <div className="mt-1 flex items-center justify-between text-[10px] font-semibold">
        <span className="uppercase tracking-[0.14em] text-[#c8d6cd]">
          Últimos {days} días
        </span>
        <span
          className={`rounded-full px-2 py-0.5 tabular-nums ${
            delta >= 0
              ? "bg-[#f0c56a]/15 text-[#f3d597]"
              : "bg-[#e28168]/20 text-[#f3b4a4]"
          }`}
        >
          {delta >= 0 ? "+" : "−"}
          {formatMoney(Math.abs(delta))}
        </span>
      </div>
    </div>
  );
}
