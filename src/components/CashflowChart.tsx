import { useState } from 'react';
import { formatCents } from '../lib/format';
import type { CurrencyCode } from '../types/wallet';

export interface MonthlyCashflowPoint {
  month: string;
  label: string;
  incomeCents: number;
  expenseCents: number;
}

interface CashflowChartProps {
  data: MonthlyCashflowPoint[];
  currency: CurrencyCode;
}

export function CashflowChart({ data, currency }: CashflowChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const maxVal = Math.max(
    10000,
    ...data.flatMap((d) => [d.incomeCents, d.expenseCents]),
  );

  const activePoint = hoveredIndex !== null ? data[hoveredIndex] : data[data.length - 1];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-5 text-slate-600">
          <span className="inline-flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-700 inline-block" aria-hidden="true" />
            Entradas
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-sm bg-slate-400 inline-block" aria-hidden="true" />
            Saídas
          </span>
        </div>

        {activePoint && (
          <div className="flex items-center gap-3 text-slate-600 font-mono tabular-nums">
            <span className="font-sans font-medium text-slate-900">{activePoint.label}:</span>
            <span className="text-emerald-700">+{formatCents(activePoint.incomeCents, currency)}</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="text-slate-700">-{formatCents(activePoint.expenseCents, currency)}</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-6 gap-3 items-end h-44 pt-4 border-b border-slate-200">
        {data.map((point, idx) => {
          const incomePct = Math.round((point.incomeCents / maxVal) * 100);
          const expensePct = Math.round((point.expenseCents / maxVal) * 100);
          const isHovered = hoveredIndex === idx;

          return (
            <button
              key={point.month}
              type="button"
              onMouseEnter={() => setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
              onFocus={() => setHoveredIndex(idx)}
              onBlur={() => setHoveredIndex(null)}
              className={`group flex flex-col items-center justify-end h-full pb-2 rounded-t-md transition-colors cursor-pointer ${
                isHovered ? 'bg-slate-50' : 'hover:bg-slate-50/70'
              }`}
              aria-label={`${point.label}: Entradas ${formatCents(point.incomeCents, currency)}, Saídas ${formatCents(point.expenseCents, currency)}`}
            >
              <div className="flex items-end justify-center gap-1.5 w-full h-32 px-2">
                <div
                  className="w-3 sm:w-4 bg-emerald-700 rounded-t-sm transition-all duration-200"
                  style={{ height: `${Math.max(point.incomeCents > 0 ? 4 : 0, incomePct)}%` }}
                />
                <div
                  className="w-3 sm:w-4 bg-slate-400 rounded-t-sm transition-all duration-200"
                  style={{ height: `${Math.max(point.expenseCents > 0 ? 4 : 0, expensePct)}%` }}
                />
              </div>
              <span className="mt-2 text-xs text-slate-600 font-medium">{point.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
