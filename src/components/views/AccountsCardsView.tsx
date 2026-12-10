import { CreditCard, Landmark, Plus } from 'lucide-react';
import { formatCents } from '../../lib/format';
import {
  ACCOUNT_TYPE_LABELS,
  type AccountAccent,
  type CurrencyCode,
  type WalletAccount,
  type WalletCard,
} from '../../types/wallet';
import { CardVisual } from '../CardVisual';

const ACCENT_DOT: Record<AccountAccent, string> = {
  emerald: 'bg-emerald-700',
  slate: 'bg-slate-800',
  indigo: 'bg-indigo-700',
  amber: 'bg-amber-600',
  rose: 'bg-rose-700',
};

interface AccountsCardsViewProps {
  currency: CurrencyCode;
  holderName: string;
  accounts: WalletAccount[];
  cards: WalletCard[];
  onAddAccount: () => void;
  onEditAccount: (account: WalletAccount) => void;
  onAddCard: () => void;
  onEditCard: (card: WalletCard) => void;
  onPayInvoice: (card: WalletCard) => void;
}

export function AccountsCardsView({
  currency,
  holderName,
  accounts,
  cards,
  onAddAccount,
  onEditAccount,
  onAddCard,
  onEditCard,
  onPayInvoice,
}: AccountsCardsViewProps) {
  const totalAccountsCents = accounts.reduce((sum, a) => sum + a.balanceCents, 0);
  const creditCards = cards.filter((c) => c.mode === 'credit');
  const totalInvoicesCents = creditCards.reduce((sum, c) => sum + c.usedCents, 0);

  return (
    <div className="space-y-8 sm:space-y-10">
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Contas e reservas</h2>
            <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
              Total em contas: {formatCents(totalAccountsCents, currency)}
            </p>
          </div>
          <button
            type="button"
            onClick={onAddAccount}
            className="min-h-[44px] sm:min-h-[38px] inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Nova conta
          </button>
        </div>

        {accounts.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Landmark className="w-5 h-5 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium text-slate-900">Nenhuma conta cadastrada</p>
                <p className="text-xs text-slate-500 mt-1">
                  Adicione conta corrente, poupança, corretora ou dinheiro em espécie.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onAddAccount}
              className="min-h-[44px] w-full sm:w-auto px-4 py-2 text-xs font-medium text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              Cadastrar conta
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
            {accounts.map((acc) => (
              <button
                key={acc.id}
                type="button"
                onClick={() => onEditAccount(acc)}
                className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 text-left hover:border-slate-300 active:bg-slate-50 transition-colors cursor-pointer flex flex-col justify-between gap-3 sm:gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${ACCENT_DOT[acc.accent]}`} aria-hidden="true" />
                      <p className="text-sm font-semibold text-slate-900 truncate">{acc.name}</p>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 truncate">
                      {acc.institution} · {ACCOUNT_TYPE_LABELS[acc.type]}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-slate-500 shrink-0">Editar</span>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Saldo atual</p>
                  <p
                    className={`text-xl font-semibold font-mono tabular-nums mt-0.5 ${
                      acc.balanceCents < 0 ? 'text-red-700' : 'text-slate-900'
                    }`}
                  >
                    {formatCents(acc.balanceCents, currency)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Cartões</h2>
            <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
              Faturas em aberto: {formatCents(totalInvoicesCents, currency)}
            </p>
          </div>
          <button
            type="button"
            onClick={onAddCard}
            className="min-h-[44px] sm:min-h-[38px] inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Novo cartão
          </button>
        </div>

        {cards.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CreditCard className="w-5 h-5 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium text-slate-900">Nenhum cartão cadastrado</p>
                <p className="text-xs text-slate-500 mt-1">
                  Cadastre seus cartões de crédito ou débito para acompanhar faturas e vencimentos.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onAddCard}
              className="min-h-[44px] w-full sm:w-auto px-4 py-2 text-xs font-medium text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              Cadastrar cartão
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
            {cards.map((card) => (
              <CardVisual
                key={card.id}
                card={card}
                currency={currency}
                holderName={holderName}
                onEdit={() => onEditCard(card)}
                onPayInvoice={() => onPayInvoice(card)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
