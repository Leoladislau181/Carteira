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
  hideValues?: boolean;
}

export function CashflowChart({ data, currency, hideValues = false }: CashflowChartProps) {
  const [selectedIndex, setSelectedIndex] = useState<number>(Math.max(0, data.length - 1));

  const maxVal = Math.max(
    10000,
    ...data.flatMap((d) => [d.incomeCents, d.expenseCents]),
  );

  const activePoint = data[selectedIndex] ?? data[data.length - 1];
  const activeNet = activePoint ? activePoint.incomeCents - activePoint.expenseCents : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-4 text-slate-600">
          <span className="inline-flex items-center gap-2 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" aria-hidden="true" />
            Entradas
          </span>
          <span className="inline-flex items-center gap-2 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-400 inline-block" aria-hidden="true" />
            Saídas
          </span>
        </div>

        {activePoint && (
          <div className="flex flex-wrap items-center gap-2.5 text-slate-600 font-mono tabular-nums">
            <span className="font-sans font-semibold text-slate-900">{activePoint.label}</span>
            <span className="text-emerald-600 font-medium">
              +{formatCents(activePoint.incomeCents, currency, false, hideValues)}
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="text-indigo-700 font-medium">
              -{formatCents(activePoint.expenseCents, currency, false, hideValues)}
            </span>
            <span aria-hidden="true" className="text-slate-300 hidden sm:inline">·</span>
            <span
              className={`hidden sm:inline font-semibold ${
                activeNet >= 0 ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              {activeNet >= 0 ? '+' : ''}
              {formatCents(activeNet, currency, false, hideValues)}
            </span>
          </div>
        )}
      </div>

      <div className="relative pt-3">
        <div
          className="absolute inset-x-0 top-3 bottom-9 flex flex-col justify-between pointer-events-none"
          aria-hidden="true"
        >
          <div className="border-t border-dashed border-slate-100 w-full" />
          <div className="border-t border-dashed border-slate-100 w-full" />
          <div className="border-t border-dashed border-slate-100 w-full" />
          <div className="border-t border-slate-200/80 w-full" />
        </div>

        <div className="relative grid grid-cols-6 gap-1.5 sm:gap-3 items-end h-48">
          {data.map((point, idx) => {
            const incomePct = Math.round((point.incomeCents / maxVal) * 100);
            const expensePct = Math.round((point.expenseCents / maxVal) * 100);
            const isSelected = selectedIndex === idx;

            return (
              <button
                key={point.month}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                onMouseEnter={() => setSelectedIndex(idx)}
                onFocus={() => setSelectedIndex(idx)}
                className={`group flex flex-col items-center justify-end h-full pb-2 rounded-2xl transition-colors cursor-pointer ${
                  isSelected ? 'bg-indigo-50/75' : 'hover:bg-slate-50/90'
                }`}
                aria-label={`${point.label}: Entradas ${formatCents(point.incomeCents, currency)}, Saídas ${formatCents(point.expenseCents, currency)}`}
              >
                <div className="flex items-end justify-center gap-1 sm:gap-1.5 w-full h-36 px-1.5">
                  <div
                    className={`w-2.5 sm:w-3.5 rounded-t-full transition-all duration-200 ${
                      isSelected
                        ? 'bg-emerald-500 shadow-sm shadow-emerald-500/30'
                        : 'bg-emerald-400/75 group-hover:bg-emerald-500'
                    }`}
                    style={{ height: `${Math.max(point.incomeCents > 0 ? 7 : 0, incomePct)}%` }}
                  />
                  <div
                    className={`w-2.5 sm:w-3.5 rounded-t-full transition-all duration-200 ${
                      isSelected
                        ? 'bg-indigo-600 shadow-sm shadow-indigo-600/25'
                        : 'bg-indigo-300/80 group-hover:bg-indigo-500'
                    }`}
                    style={{ height: `${Math.max(point.expenseCents > 0 ? 7 : 0, expensePct)}%` }}
                  />
                </div>
                <span
                  className={`mt-2.5 text-xs transition-colors ${
                    isSelected ? 'text-indigo-700 font-semibold' : 'text-slate-500 font-medium'
                  }`}
                >
                  {point.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
