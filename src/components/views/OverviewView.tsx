import { ArrowDownLeft, ArrowRight, ArrowUpRight, Landmark, PiggyBank, Plus } from 'lucide-react';
import { formatCents, formatDateBR, formatShortMonth, shiftMonthISO } from '../../lib/format';
import type {
  CurrencyCode,
  WalletAccount,
  WalletCard,
  WalletGoal,
  WalletTransaction,
  WalletView,
} from '../../types/wallet';
import { CashflowChart, type MonthlyCashflowPoint } from '../CashflowChart';

interface OverviewViewProps {
  currency: CurrencyCode;
  selectedMonth: string;
  accounts: WalletAccount[];
  cards: WalletCard[];
  transactions: WalletTransaction[];
  goals: WalletGoal[];
  seededDemo: boolean;
  seeding: boolean;
  onSeedDemo: () => void;
  onNavigate: (view: WalletView) => void;
  onOpenNewAccount: () => void;
  onOpenNewTransaction: () => void;
  onEditTransaction: (tx: WalletTransaction) => void;
  onPayCardInvoice: (card: WalletCard) => void;
}

export function OverviewView({
  currency,
  selectedMonth,
  accounts,
  cards,
  transactions,
  goals,
  seededDemo,
  seeding,
  onSeedDemo,
  onNavigate,
  onOpenNewAccount,
  onOpenNewTransaction,
  onEditTransaction,
  onPayCardInvoice,
}: OverviewViewProps) {
  const isEmptyWallet =
    accounts.length === 0 && cards.length === 0 && transactions.length === 0 && goals.length === 0;

  if (isEmptyWallet) {
    return (
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 lg:p-12 max-w-2xl">
        <p className="text-xs font-medium text-emerald-700 mb-2">Primeiros passos</p>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Sua carteira está pronta para começar</h2>
        <p className="text-sm text-slate-600 leading-relaxed mt-3">
          Cadastre sua primeira conta bancária ou dinheiro em espécie para acompanhar saldos, registrar lançamentos e controlar limites de cartão.
        </p>
        <div className="mt-6 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
          <button
            type="button"
            onClick={onOpenNewAccount}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Adicionar primeira conta
          </button>
          {!seededDemo && (
            <button
              type="button"
              onClick={onSeedDemo}
              disabled={seeding}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
            >
              {seeding ? 'Preparando carteira...' : 'Carregar dados de exemplo'}
            </button>
          )}
        </div>
      </section>
    );
  }

  const totalBalanceCents = accounts.reduce((sum, acc) => sum + acc.balanceCents, 0);
  const creditCards = cards.filter((c) => c.mode === 'credit');
  const totalCardUsedCents = creditCards.reduce((sum, c) => sum + c.usedCents, 0);
  const totalCardLimitCents = creditCards.reduce((sum, c) => sum + c.limitCents, 0);
  const availableCreditCents = Math.max(0, totalCardLimitCents - totalCardUsedCents);

  const monthTransactions = transactions.filter((t) => t.date.startsWith(selectedMonth));
  const monthIncomeCents = monthTransactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amountCents, 0);
  const monthExpenseCents = monthTransactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amountCents, 0);
  const monthNetCents = monthIncomeCents - monthExpenseCents;

  const cashflowPoints: MonthlyCashflowPoint[] = Array.from({ length: 6 }, (_, i) => {
    const month = shiftMonthISO(selectedMonth, i - 5);
    const inMonth = transactions.filter((t) => t.date.startsWith(month));
    return {
      month,
      label: formatShortMonth(month),
      incomeCents: inMonth.filter((t) => t.type === 'income').reduce((s, t) => s + t.amountCents, 0),
      expenseCents: inMonth.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amountCents, 0),
    };
  });

  const categoryTotals = new Map<string, number>();
  for (const tx of monthTransactions) {
    if (tx.type === 'expense') {
      categoryTotals.set(tx.category, (categoryTotals.get(tx.category) ?? 0) + tx.amountCents);
    }
  }
  const sortedCategories = Array.from(categoryTotals.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  const accountMap = new Map(accounts.map((a) => [a.id, a.name]));
  const cardMap = new Map(cards.map((c) => [c.id, c.name]));
  const recentTransactions = transactions.slice(0, 7);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* 2-column compact KPI grid on mobile, 4-column on xl */}
      <section aria-label="Resumo financeiro" className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 min-w-0">
          <p className="text-xs text-slate-500 truncate">Saldo consolidado</p>
          <p className="text-base sm:text-2xl font-semibold text-slate-900 font-mono tabular-nums mt-1.5 sm:mt-2 truncate">
            {formatCents(totalBalanceCents, currency)}
          </p>
          <p className="text-[11px] sm:text-xs text-slate-500 mt-1.5 sm:mt-2 truncate">
            {accounts.length} {accounts.length === 1 ? 'conta ativa' : 'contas ativas'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 min-w-0">
          <p className="text-xs text-slate-500 truncate">Entradas no mês</p>
          <p className="text-base sm:text-2xl font-semibold text-emerald-700 font-mono tabular-nums mt-1.5 sm:mt-2 truncate">
            {formatCents(monthIncomeCents, currency)}
          </p>
          <p className="text-[11px] sm:text-xs text-slate-500 mt-1.5 sm:mt-2 truncate">
            Líquido:{' '}
            <span className={`font-mono tabular-nums font-medium ${monthNetCents >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
              {monthNetCents >= 0 ? '+' : ''}
              {formatCents(monthNetCents, currency)}
            </span>
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 min-w-0">
          <p className="text-xs text-slate-500 truncate">Saídas no mês</p>
          <p className="text-base sm:text-2xl font-semibold text-slate-900 font-mono tabular-nums mt-1.5 sm:mt-2 truncate">
            {formatCents(monthExpenseCents, currency)}
          </p>
          <p className="text-[11px] sm:text-xs text-slate-500 mt-1.5 sm:mt-2 truncate">
            {monthTransactions.filter((t) => t.type === 'expense').length} despesas
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 min-w-0">
          <p className="text-xs text-slate-500 truncate">Faturas abertas</p>
          <p className="text-base sm:text-2xl font-semibold text-slate-900 font-mono tabular-nums mt-1.5 sm:mt-2 truncate">
            {formatCents(totalCardUsedCents, currency)}
          </p>
          <p className="text-[11px] sm:text-xs text-slate-500 mt-1.5 sm:mt-2 font-mono tabular-nums truncate">
            Livre: {formatCents(availableCreditCents, currency)}
          </p>
        </div>
      </section>

      {/* Cashflow & Category breakdown */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Fluxo de caixa (6 meses)</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Comparativo mensal entre entradas e saídas.
              </p>
            </div>
          </div>
          <CashflowChart data={cashflowPoints} currency={currency} />
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Gastos por categoria</h2>
                <p className="text-xs text-slate-500 mt-0.5">Distribuição das despesas do mês</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('transactions')}
                className="min-h-[40px] px-2 -mr-2 text-xs font-medium text-emerald-700 hover:text-emerald-800 cursor-pointer whitespace-nowrap shrink-0 flex items-center"
              >
                Ver extrato
              </button>
            </div>

            {sortedCategories.length === 0 ? (
              <p className="text-sm text-slate-500 py-8">
                Nenhuma despesa registrada neste mês.
              </p>
            ) : (
              <div className="space-y-3.5">
                {sortedCategories.map(([cat, cents]) => {
                  const pct = monthExpenseCents > 0 ? Math.round((cents / monthExpenseCents) * 100) : 0;
                  return (
                    <div key={cat} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-slate-800 truncate">{cat}</span>
                        <span className="font-mono tabular-nums text-slate-700 whitespace-nowrap shrink-0">
                          {formatCents(cents, currency)}{' '}
                          <span className="text-slate-400">({pct}%)</span>
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-slate-800 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Recent transactions + Accounts & Goals */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-200 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-slate-900">Últimos lançamentos</h2>
              <p className="text-xs text-slate-500 truncate">Toque em um lançamento para editar</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenNewTransaction}
                className="min-h-[40px] px-2.5 text-xs font-medium text-emerald-700 hover:text-emerald-800 cursor-pointer whitespace-nowrap"
              >
                + Lançar
              </button>
              <button
                type="button"
                onClick={() => onNavigate('transactions')}
                className="min-h-[40px] px-2 inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer whitespace-nowrap"
              >
                <span>Todos</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="p-8 text-center space-y-3">
              <p className="text-sm text-slate-500">Nenhum lançamento registrado até o momento.</p>
              <button
                type="button"
                onClick={onOpenNewTransaction}
                className="min-h-[44px] px-4 py-2 text-xs font-medium text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors cursor-pointer"
              >
                Registrar primeiro lançamento
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentTransactions.map((tx) => {
                const originLabel = tx.cardId
                  ? cardMap.get(tx.cardId) ?? 'Cartão'
                  : tx.type === 'transfer'
                    ? `${accountMap.get(tx.accountId) ?? 'Origem'} → ${accountMap.get(tx.toAccountId) ?? 'Destino'}`
                    : accountMap.get(tx.accountId) ?? 'Conta';

                return (
                  <button
                    key={tx.id}
                    type="button"
                    onClick={() => onEditTransaction(tx)}
                    className="w-full min-h-[60px] px-4 sm:px-6 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 active:bg-slate-100/70 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                          tx.type === 'income'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                        aria-hidden="true"
                      >
                        {tx.type === 'income' ? (
                          <ArrowDownLeft className="w-4 h-4" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">{tx.description}</p>
                        <p className="text-xs text-slate-500 truncate">
                          {tx.category} · {originLabel} · {formatDateBR(tx.date)}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`font-mono tabular-nums text-sm font-medium whitespace-nowrap shrink-0 ${
                        tx.type === 'income'
                          ? 'text-emerald-700'
                          : tx.type === 'transfer'
                            ? 'text-slate-600'
                            : 'text-slate-900'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : ''}
                      {formatCents(tx.amountCents, currency)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-5 sm:space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Landmark className="w-4 h-4 text-slate-600" aria-hidden="true" />
                <h2 className="text-base font-semibold text-slate-900">Contas e cartões</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('accounts')}
                className="min-h-[40px] px-2 -mr-2 text-xs font-medium text-emerald-700 hover:text-emerald-800 cursor-pointer whitespace-nowrap flex items-center"
              >
                Gerenciar
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {accounts.slice(0, 4).map((acc) => (
                <div key={acc.id} className="py-2.5 flex items-center justify-between gap-4 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900 truncate">{acc.name}</p>
                    <p className="text-xs text-slate-500 truncate">{acc.institution}</p>
                  </div>
                  <span className="font-mono tabular-nums font-medium text-slate-900 whitespace-nowrap">
                    {formatCents(acc.balanceCents, currency)}
                  </span>
                </div>
              ))}

              {creditCards.slice(0, 2).map((card) => (
                <div key={card.id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900 truncate">
                      {card.name} · •••• {card.last4}
                    </p>
                    <p className="text-xs text-slate-500">Vence dia {String(card.dueDay).padStart(2, '0')}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono tabular-nums font-medium text-slate-900">
                      {formatCents(card.usedCents, currency)}
                    </span>
                    {card.usedCents > 0 && (
                      <button
                        type="button"
                        onClick={() => onPayCardInvoice(card)}
                        className="min-h-[36px] px-2 text-xs font-medium text-emerald-700 hover:text-emerald-800 cursor-pointer"
                      >
                        Pagar
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <PiggyBank className="w-4 h-4 text-slate-600" aria-hidden="true" />
                <h2 className="text-base font-semibold text-slate-900">Metas</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('goals')}
                className="min-h-[40px] px-2 -mr-2 text-xs font-medium text-emerald-700 hover:text-emerald-800 cursor-pointer whitespace-nowrap flex items-center"
              >
                Ver metas
              </button>
            </div>

            {goals.length === 0 ? (
              <p className="text-xs text-slate-500">
                Nenhuma meta cadastrada ainda. Crie reservas para objetivos específicos.
              </p>
            ) : (
              <div className="space-y-4">
                {goals.slice(0, 3).map((goal) => {
                  const pct = Math.min(100, Math.round((goal.currentCents / goal.targetCents) * 100));
                  return (
                    <div key={goal.id} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-slate-800 truncate">{goal.name}</span>
                        <span className="font-mono tabular-nums text-slate-600 whitespace-nowrap">
                          {pct}% · {formatCents(goal.currentCents, currency)}
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-700 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
