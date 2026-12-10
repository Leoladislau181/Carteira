import { Wifi } from 'lucide-react';
import { formatCents } from '../lib/format';
import { CARD_BRAND_LABELS, type CardTheme, type CurrencyCode, type WalletCard } from '../types/wallet';

const THEME_STYLES: Record<CardTheme, string> = {
  obsidian: 'bg-slate-900 text-white border-slate-800',
  emerald: 'bg-emerald-900 text-white border-emerald-800',
  titanium: 'bg-zinc-800 text-zinc-100 border-zinc-700',
  navy: 'bg-indigo-950 text-white border-indigo-900',
};

interface CardVisualProps {
  card: WalletCard;
  currency: CurrencyCode;
  holderName: string;
  onEdit?: () => void;
  onPayInvoice?: () => void;
}

export function CardVisual({ card, currency, holderName, onEdit, onPayInvoice }: CardVisualProps) {
  const usagePct =
    card.limitCents > 0 ? Math.min(100, Math.round((card.usedCents / card.limitCents) * 100)) : 0;
  const availableCents = Math.max(0, card.limitCents - card.usedCents);

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
      <div className={`p-5 border-b ${THEME_STYLES[card.theme]} flex flex-col justify-between min-h-[172px]`}>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">{card.name}</p>
            <p className="text-xs opacity-75">
              {card.mode === 'credit' ? 'Crédito' : 'Débito'} · {CARD_BRAND_LABELS[card.brand]}
            </p>
          </div>
          <Wifi className="w-4 h-4 opacity-70 rotate-90 shrink-0" aria-hidden="true" />
        </div>

        <div className="my-3 flex items-center gap-3">
          <svg width="32" height="24" viewBox="0 0 32 24" fill="none" aria-hidden="true" className="opacity-85 shrink-0">
            <rect x="0.5" y="0.5" width="31" height="23" rx="4" stroke="currentColor" strokeOpacity="0.45" fill="currentColor" fillOpacity="0.12" />
            <path d="M10 1V23M22 1V23M1 9H10M22 9H31M1 15H10M22 15H31" stroke="currentColor" strokeOpacity="0.35" />
          </svg>
          <span className="font-mono text-sm tracking-wider opacity-90 tabular-nums truncate">
            •••• •••• {card.last4}
          </span>
        </div>

        <div className="flex items-center justify-between gap-4 text-xs opacity-80">
          <span className="truncate">{holderName}</span>
          {card.mode === 'credit' && (
            <span className="font-mono tabular-nums whitespace-nowrap shrink-0">
              Fecha {String(card.closingDay).padStart(2, '0')} · Vence {String(card.dueDay).padStart(2, '0')}
            </span>
          )}
        </div>
      </div>

      <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
        {card.mode === 'credit' ? (
          <div className="space-y-2">
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="text-slate-500">Fatura atual</span>
              <span className="font-mono tabular-nums font-semibold text-slate-900">
                {formatCents(card.usedCents, currency)}
              </span>
            </div>
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-200 ${
                  usagePct >= 85 ? 'bg-red-600' : usagePct >= 60 ? 'bg-amber-600' : 'bg-emerald-700'
                }`}
                style={{ width: `${usagePct}%` }}
              />
            </div>
            <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
              <span className="font-mono tabular-nums truncate">
                Livre: {formatCents(availableCents, currency)}
              </span>
              <span className="font-mono tabular-nums whitespace-nowrap shrink-0">
                {usagePct}% de {formatCents(card.limitCents, currency, true)}
              </span>
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-500">
            Cartão de débito vinculado diretamente ao saldo da conta.
          </p>
        )}

        {(onEdit || (onPayInvoice && card.mode === 'credit' && card.usedCents > 0)) && (
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
            {onEdit ? (
              <button
                type="button"
                onClick={onEdit}
                className="min-h-[44px] sm:min-h-[36px] px-2 -ml-2 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Editar cartão
              </button>
            ) : (
              <span />
            )}
            {onPayInvoice && card.mode === 'credit' && card.usedCents > 0 && (
              <button
                type="button"
                onClick={onPayInvoice}
                className="min-h-[44px] sm:min-h-[36px] px-3.5 py-2 text-xs font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Pagar fatura
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
