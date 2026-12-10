import { Plus, Wifi } from 'lucide-react';
import { formatCents } from '../lib/format';
import {
  CARD_BRAND_LABELS,
  type CardBrand,
  type CardTheme,
  type CurrencyCode,
  type WalletCard,
} from '../types/wallet';

const THEME_STYLES: Record<CardTheme, string> = {
  obsidian: 'bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#090d16] text-white',
  emerald: 'bg-gradient-to-br from-[#064e3b] via-[#047857] to-[#022c22] text-white',
  titanium: 'bg-gradient-to-br from-[#3f3f46] via-[#27272a] to-[#18181b] text-zinc-100',
  navy: 'bg-gradient-to-br from-[#1e1b4b] via-[#312e81] to-[#0f172a] text-white',
};

function BrandBadge({ brand }: { brand: CardBrand }) {
  if (brand === 'mastercard') {
    return (
      <span className="inline-flex items-center" aria-label="Mastercard">
        <span className="w-5 h-5 rounded-full bg-rose-500/90 inline-block" />
        <span className="w-5 h-5 rounded-full bg-amber-400/90 -ml-2 inline-block" />
      </span>
    );
  }
  return (
    <span className="text-[11px] font-semibold tracking-wider uppercase opacity-80 font-mono">
      {CARD_BRAND_LABELS[brand]}
    </span>
  );
}

interface CardVisualProps {
  card: WalletCard;
  currency: CurrencyCode;
  holderName: string;
  hideValues?: boolean;
  onEdit?: () => void;
  onPayInvoice?: () => void;
  onQuickExpense?: () => void;
}

export function CardVisual({
  card,
  currency,
  holderName,
  hideValues = false,
  onEdit,
  onPayInvoice,
  onQuickExpense,
}: CardVisualProps) {
  const usagePct =
    card.limitCents > 0 ? Math.min(100, Math.round((card.usedCents / card.limitCents) * 100)) : 0;
  const availableCents = Math.max(0, card.limitCents - card.usedCents);

  return (
    <div className="surface-card rounded-3xl overflow-hidden flex flex-col p-2.5 gap-2.5">
      <div
        className={`relative p-5 rounded-2xl overflow-hidden ${THEME_STYLES[card.theme]} flex flex-col justify-between min-h-[184px]`}
      >
        {/* Ambient metallic sheen */}
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_12%,rgba(255,255,255,0.18),transparent_48%)]"
          aria-hidden="true"
        />

        <div className="relative flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-base font-display font-semibold truncate">{card.name}</p>
            <p className="text-xs opacity-75 mt-0.5">
              {card.mode === 'credit' ? 'Crédito' : 'Débito'} · {CARD_BRAND_LABELS[card.brand]}
            </p>
          </div>
          <Wifi className="w-4 h-4 opacity-75 rotate-90 shrink-0" aria-hidden="true" />
        </div>

        <div className="relative my-3 flex items-center gap-3">
          <svg width="34" height="24" viewBox="0 0 34 24" fill="none" aria-hidden="true" className="opacity-90 shrink-0">
            <rect
              x="0.5"
              y="0.5"
              width="33"
              height="23"
              rx="4.5"
              stroke="currentColor"
              strokeOpacity="0.45"
              fill="currentColor"
              fillOpacity="0.14"
            />
            <path
              d="M11 1V23M23 1V23M1 8.5H11M23 8.5H33M1 15.5H11M23 15.5H33"
              stroke="currentColor"
              strokeOpacity="0.38"
            />
          </svg>
          <span className="font-mono text-sm tracking-[0.18em] opacity-90 tabular-nums truncate">
            •••• {card.last4}
          </span>
        </div>

        <div className="relative flex items-center justify-between gap-4 text-xs opacity-85">
          <div className="min-w-0">
            <p className="truncate font-medium">{holderName}</p>
            {card.mode === 'credit' && (
              <p className="font-mono tabular-nums text-[11px] opacity-75 mt-0.5">
                Fecha {String(card.closingDay).padStart(2, '0')} · Vence {String(card.dueDay).padStart(2, '0')}
              </p>
            )}
          </div>
          <BrandBadge brand={card.brand} />
        </div>
      </div>

      <div className="px-2.5 pb-2 pt-1 space-y-3 flex-1 flex flex-col justify-between">
        {card.mode === 'credit' ? (
          <div className="space-y-2">
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="text-slate-500">Fatura atual</span>
              <span className="font-mono tabular-nums text-sm font-semibold text-slate-900">
                {formatCents(card.usedCents, currency, false, hideValues)}
              </span>
            </div>
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-200 ${
                  usagePct >= 85 ? 'bg-rose-600' : usagePct >= 60 ? 'bg-amber-500' : 'bg-indigo-600'
                }`}
                style={{ width: `${usagePct}%` }}
              />
            </div>
            <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
              <span className="font-mono tabular-nums truncate">
                Livre: {formatCents(availableCents, currency, false, hideValues)}
              </span>
              <span className="font-mono tabular-nums whitespace-nowrap shrink-0">
                {usagePct}% de {formatCents(card.limitCents, currency, true, hideValues)}
              </span>
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-500 py-1">
            Cartão de débito vinculado diretamente ao saldo da conta.
          </p>
        )}

        {(onEdit || onQuickExpense || (onPayInvoice && card.mode === 'credit' && card.usedCents > 0)) && (
          <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              {onEdit && (
                <button
                  type="button"
                  onClick={onEdit}
                  className="min-h-[40px] sm:min-h-[36px] px-1 -ml-1 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Editar
                </button>
              )}
              {onQuickExpense && card.mode === 'credit' && (
                <button
                  type="button"
                  onClick={onQuickExpense}
                  className="min-h-[40px] sm:min-h-[36px] inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Lançar</span>
                </button>
              )}
            </div>
            {onPayInvoice && card.mode === 'credit' && card.usedCents > 0 && (
              <button
                type="button"
                onClick={onPayInvoice}
                className="min-h-[40px] sm:min-h-[36px] px-3.5 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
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
