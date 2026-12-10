import { ArrowLeftRight, Banknote, CreditCard, Landmark, PiggyBank, Plus, TrendingUp } from 'lucide-react';
import { formatCents } from '../../lib/format';
import {
  ACCOUNT_TYPE_LABELS,
  type AccountAccent,
  type AccountType,
  type CurrencyCode,
  type WalletAccount,
  type WalletCard,
} from '../../types/wallet';
import { CardVisual } from '../CardVisual';

const ACCENT_ICON_BG: Record<AccountAccent, string> = {
  emerald: 'bg-emerald-50 text-emerald-600',
  slate: 'bg-slate-100 text-slate-700',
  indigo: 'bg-indigo-50 text-indigo-600',
  amber: 'bg-amber-50 text-amber-600',
  rose: 'bg-rose-50 text-rose-600',
};

const ACCOUNT_ICONS: Record<AccountType, typeof Landmark> = {
  checking: Landmark,
  savings: PiggyBank,
  investment: TrendingUp,
  cash: Banknote,
};

interface AccountsCardsViewProps {
  currency: CurrencyCode;
  holderName: string;
  hideValues: boolean;
  accounts: WalletAccount[];
  cards: WalletCard[];
  onAddAccount: () => void;
  onEditAccount: (account: WalletAccount) => void;
  onQuickTransfer: () => void;
  onAddCard: () => void;
  onEditCard: (card: WalletCard) => void;
  onPayInvoice: (card: WalletCard) => void;
  onQuickCardExpense: (card: WalletCard) => void;
}

export function AccountsCardsView({
  currency,
  holderName,
  hideValues,
  accounts,
  cards,
  onAddAccount,
  onEditAccount,
  onQuickTransfer,
  onAddCard,
  onEditCard,
  onPayInvoice,
  onQuickCardExpense,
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
              Total em contas: {formatCents(totalAccountsCents, currency, false, hideValues)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {accounts.length >= 2 && (
              <button
                type="button"
                onClick={onQuickTransfer}
                className="min-h-[44px] sm:min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <ArrowLeftRight className="w-3.5 h-3.5 text-indigo-600" />
                <span>Transferir</span>
              </button>
            )}
            <button
              type="button"
              onClick={onAddAccount}
              className="min-h-[44px] sm:min-h-[38px] inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Nova conta
            </button>
          </div>
        </div>

        {accounts.length === 0 ? (
          <div className="surface-card rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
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
              className="min-h-[44px] w-full sm:w-auto px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              Cadastrar conta
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5 sm:gap-4">
            {accounts.map((acc) => {
              const Icon = ACCOUNT_ICONS[acc.type];
              return (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => onEditAccount(acc)}
                  className="surface-card rounded-2xl p-5 text-left hover:-translate-y-0.5 active:translate-y-0 transition-transform duration-150 cursor-pointer flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${ACCENT_ICON_BG[acc.accent]}`}>
                        <Icon className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">{acc.name}</p>
                        <p className="text-xs text-slate-500 mt-0.5 truncate">
                          {acc.institution} · {ACCOUNT_TYPE_LABELS[acc.type]}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-medium text-indigo-600 shrink-0">Editar</span>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Saldo atual</p>
                    <p
                      className={`text-xl font-display font-semibold font-mono tabular-nums mt-0.5 ${
                        acc.balanceCents < 0 ? 'text-rose-600' : 'text-slate-900'
                      }`}
                    >
                      {formatCents(acc.balanceCents, currency, false, hideValues)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Cartões</h2>
            <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
              Faturas em aberto: {formatCents(totalInvoicesCents, currency, false, hideValues)}
            </p>
          </div>
          <button
            type="button"
            onClick={onAddCard}
            className="min-h-[44px] sm:min-h-[38px] inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Novo cartão
          </button>
        </div>

        {cards.length === 0 ? (
          <div className="surface-card rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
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
              className="min-h-[44px] w-full sm:w-auto px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors cursor-pointer whitespace-nowrap"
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
                hideValues={hideValues}
                onEdit={() => onEditCard(card)}
                onPayInvoice={() => onPayInvoice(card)}
                onQuickExpense={() => onQuickCardExpense(card)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
