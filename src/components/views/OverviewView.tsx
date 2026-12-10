import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  CreditCard,
  Eye,
  EyeOff,
  Landmark,
  PiggyBank,
  Plus,
} from 'lucide-react';
import { formatRelativeDayLabel } from '../../lib/dateGrouping';
import { formatCents, formatShortMonth, shiftMonthISO } from '../../lib/format';
import type {
  CurrencyCode,
  TransactionType,
  WalletAccount,
  WalletCard,
  WalletGoal,
  WalletTransaction,
  WalletView,
} from '../../types/wallet';
import { CashflowChart, type MonthlyCashflowPoint } from '../CashflowChart';

const CATEGORY_BAR_COLORS = [
  'bg-indigo-600',
  'bg-sky-500',
  'bg-violet-500',
  'bg-teal-500',
  'bg-amber-500',
  'bg-slate-400',
];

interface OverviewViewProps {
  currency: CurrencyCode;
  selectedMonth: string;
  hideValues: boolean;
  onToggleHideValues: () => void;
  accounts: WalletAccount[];
  cards: WalletCard[];
  transactions: WalletTransaction[];
  goals: WalletGoal[];
  seededDemo: boolean;
  seeding: boolean;
  onSeedDemo: () => void;
  onNavigate: (view: WalletView) => void;
  onSelectCategoryFilter: (category: string) => void;
  onOpenNewAccount: () => void;
  onOpenNewTransaction: (initialType?: TransactionType) => void;
  onEditTransaction: (tx: WalletTransaction) => void;
  onPayCardInvoice: (card: WalletCard) => void;
}

export function OverviewView({
  currency,
  selectedMonth,
  hideValues,
  onToggleHideValues,
  accounts,
  cards,
  transactions,
  goals,
  seededDemo,
  seeding,
  onSeedDemo,
  onNavigate,
  onSelectCategoryFilter,
  onOpenNewAccount,
  onOpenNewTransaction,
  onEditTransaction,
  onPayCardInvoice,
}: OverviewViewProps) {
  const isEmptyWallet =
    accounts.length === 0 && cards.length === 0 && transactions.length === 0 && goals.length === 0;

  if (isEmptyWallet) {
    return (
      <section className="surface-card rounded-3xl p-6 sm:p-10 max-w-2xl space-y-5">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-indigo-600">Primeiros passos</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Sua carteira está pronta para começar
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Cadastre sua primeira conta bancária ou dinheiro em espécie para acompanhar saldos, registrar lançamentos e controlar limites de cartão.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-1">
          <button
            type="button"
            onClick={onOpenNewAccount}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors cursor-pointer whitespace-nowrap shadow-sm shadow-indigo-600/20"
          >
            <Plus className="w-4 h-4" />
            Adicionar primeira conta
          </button>
          {!seededDemo && (
            <button
              type="button"
              onClick={onSeedDemo}
              disabled={seeding}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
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
  const creditUsagePct =
    totalCardLimitCents > 0 ? Math.min(100, Math.round((totalCardUsedCents / totalCardLimitCents) * 100)) : 0;

  const monthTransactions = transactions.filter((t) => t.date.startsWith(selectedMonth));
  const monthIncomeCents = monthTransactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amountCents, 0);
  const monthExpenseCents = monthTransactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amountCents, 0);
  const monthNetCents = monthIncomeCents - monthExpenseCents;
  const committedPct =
    monthIncomeCents > 0 ? Math.min(100, Math.round((monthExpenseCents / monthIncomeCents) * 100)) : 0;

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
    <div className="space-y-6">
      {/* Focal Anchor Hero + Supporting KPI Trio */}
      <section aria-label="Resumo financeiro" className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        {/* Midnight Sapphire Hero Balance Card */}
        <div className="relative overflow-hidden lg:col-span-5 rounded-3xl bg-gradient-to-br from-[#0c1324] via-[#15203b] to-[#0a0f1e] text-white p-5 sm:p-6 flex flex-col justify-between gap-5 shadow-xl shadow-slate-950/15">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(99,102,241,0.28),transparent_58%)]"
            aria-hidden="true"
          />

          <div className="relative space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-indigo-200/85">Saldo consolidado</span>
              <button
                type="button"
                onClick={onToggleHideValues}
                aria-label={hideValues ? 'Mostrar valores' : 'Ocultar valores'}
                className="min-h-[36px] px-2.5 -mr-1.5 inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
              >
                {hideValues ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{hideValues ? 'Mostrar' : 'Ocultar'}</span>
              </button>
            </div>

            <p className="text-3xl sm:text-4xl font-display font-bold font-mono tabular-nums tracking-tight text-white">
              {formatCents(totalBalanceCents, currency, false, hideValues)}
            </p>

            <p className="text-xs text-slate-300/90 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>
                {accounts.length} {accounts.length === 1 ? 'conta ativa' : 'contas ativas'}
              </span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>
                Resultado do mês:{' '}
                <strong className={`font-mono tabular-nums ${monthNetCents >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {monthNetCents >= 0 ? '+' : ''}
                  {formatCents(monthNetCents, currency, false, hideValues)}
                </strong>
              </span>
            </p>
          </div>

          {/* 1-tap Quick Actions */}
          <div className="relative grid grid-cols-3 gap-2 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={() => onOpenNewTransaction('expense')}
              className="min-h-[44px] px-2 py-2 rounded-2xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/[0.08] active:scale-[0.98] transition-all flex flex-col sm:flex-row items-center justify-center gap-1.5 text-xs font-medium text-white cursor-pointer"
            >
              <ArrowUpRight className="w-3.5 h-3.5 text-rose-300 shrink-0" />
              <span>Saída</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenNewTransaction('income')}
              className="min-h-[44px] px-2 py-2 rounded-2xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/[0.08] active:scale-[0.98] transition-all flex flex-col sm:flex-row items-center justify-center gap-1.5 text-xs font-medium text-white cursor-pointer"
            >
              <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              <span>Entrada</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenNewTransaction('transfer')}
              disabled={accounts.length < 2}
              className="min-h-[44px] px-2 py-2 rounded-2xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/[0.08] active:scale-[0.98] transition-all flex flex-col sm:flex-row items-center justify-center gap-1.5 text-xs font-medium text-white cursor-pointer disabled:opacity-40"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-indigo-300 shrink-0" />
              <span>Transferir</span>
            </button>
          </div>
        </div>

        {/* Supporting Metric Tiles */}
        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
          <div className="surface-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500 truncate">Entradas no mês</span>
              <span className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <ArrowDownLeft className="w-4 h-4" />
              </span>
            </div>
            <div>
              <p className="text-lg sm:text-2xl font-display font-semibold text-emerald-600 font-mono tabular-nums truncate">
                {formatCents(monthIncomeCents, currency, false, hideValues)}
              </p>
              <p className="text-xs text-slate-500 mt-1.5 truncate">
                {monthTransactions.filter((t) => t.type === 'income').length}{' '}
                {monthTransactions.filter((t) => t.type === 'income').length === 1 ? 'recebimento' : 'recebimentos'}
              </p>
            </div>
          </div>

          <div className="surface-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500 truncate">Saídas no mês</span>
              <span className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </div>
            <div className="space-y-2">
              <p className="text-lg sm:text-2xl font-display font-semibold text-slate-900 font-mono tabular-nums truncate">
                {formatCents(monthExpenseCents, currency, false, hideValues)}
              </p>
              {monthIncomeCents > 0 ? (
                <div className="space-y-1">
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${committedPct > 85 ? 'bg-rose-500' : 'bg-indigo-600'}`}
                      style={{ width: `${committedPct}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 truncate font-mono tabular-nums">
                    {committedPct}% da receita
                  </p>
                </div>
              ) : (
                <p className="text-xs text-slate-500 truncate">
                  {monthTransactions.filter((t) => t.type === 'expense').length} despesas
                </p>
              )}
            </div>
          </div>

          <div className="col-span-2 sm:col-span-1 surface-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500 truncate">Faturas abertas</span>
              <span className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <CreditCard className="w-4 h-4" />
              </span>
            </div>
            <div className="space-y-2">
              <p className="text-lg sm:text-2xl font-display font-semibold text-slate-900 font-mono tabular-nums truncate">
                {formatCents(totalCardUsedCents, currency, false, hideValues)}
              </p>
              <div className="space-y-1">
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${creditUsagePct >= 80 ? 'bg-rose-600' : 'bg-indigo-600'}`}
                    style={{ width: `${creditUsagePct}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-500 font-mono tabular-nums truncate">
                  Livre: {formatCents(availableCreditCents, currency, false, hideValues)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cashflow & Interactive Category Breakdown */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 surface-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900">Fluxo de caixa (6 meses)</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Toque ou passe o cursor em um mês para comparar entradas, saídas e saldo líquido.
            </p>
          </div>
          <CashflowChart data={cashflowPoints} currency={currency} hideValues={hideValues} />
        </div>

        <div className="lg:col-span-5 surface-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Onde foi seu dinheiro</h2>
                <p className="text-xs text-slate-500 mt-0.5">Toque em uma categoria para filtrar</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('transactions')}
                className="min-h-[40px] px-2 -mr-2 text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer whitespace-nowrap shrink-0 flex items-center"
              >
                Ver extrato
              </button>
            </div>

            {sortedCategories.length === 0 ? (
              <p className="text-sm text-slate-500 py-8">
                Nenhuma despesa registrada neste mês.
              </p>
            ) : (
              <div className="space-y-1.5">
                {sortedCategories.map(([cat, cents], index) => {
                  const pct = monthExpenseCents > 0 ? Math.round((cents / monthExpenseCents) * 100) : 0;
                  const barColor = CATEGORY_BAR_COLORS[index % CATEGORY_BAR_COLORS.length];
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => onSelectCategoryFilter(cat)}
                      className="w-full text-left p-2.5 -mx-2.5 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-slate-800 truncate">{cat}</span>
                        <span className="font-mono tabular-nums text-slate-700 whitespace-nowrap shrink-0">
                          {formatCents(cents, currency, false, hideValues)}{' '}
                          <span className="text-slate-400">({pct}%)</span>
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className={`h-full ${barColor} rounded-full`} style={{ width: `${pct}%` }} />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Recent Activity + Accounts & Goals */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 surface-card rounded-2xl overflow-hidden">
          <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-slate-900">Atividade recente</h2>
              <p className="text-xs text-slate-500 truncate">Toque em qualquer item para editar</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('transactions')}
              className="min-h-[40px] px-2.5 inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Ver tudo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="p-8 text-center space-y-3">
              <p className="text-sm text-slate-500">Nenhum lançamento registrado até o momento.</p>
              <button
                type="button"
                onClick={() => onOpenNewTransaction('expense')}
                className="min-h-[44px] px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors cursor-pointer"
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
                    className="w-full min-h-[64px] px-5 sm:px-6 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50/90 active:bg-slate-100/70 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          tx.type === 'income'
                            ? 'bg-emerald-50 text-emerald-600'
                            : tx.type === 'transfer'
                              ? 'bg-indigo-50 text-indigo-600'
                              : 'bg-slate-100 text-slate-700'
                        }`}
                        aria-hidden="true"
                      >
                        {tx.type === 'income' ? (
                          <ArrowDownLeft className="w-4 h-4" />
                        ) : tx.type === 'transfer' ? (
                          <ArrowLeftRight className="w-4 h-4" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">{tx.description}</p>
                        <p className="text-xs text-slate-500 truncate mt-0.5">
                          {tx.category} · {originLabel} · {formatRelativeDayLabel(tx.date)}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`font-mono tabular-nums text-sm font-semibold whitespace-nowrap shrink-0 ${
                        tx.type === 'income'
                          ? 'text-emerald-600'
                          : tx.type === 'transfer'
                            ? 'text-indigo-600'
                            : 'text-slate-900'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : ''}
                      {formatCents(tx.amountCents, currency, false, hideValues)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Landmark className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                <h2 className="text-base font-semibold text-slate-900">Contas e cartões</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('accounts')}
                className="min-h-[40px] px-2 -mr-2 text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer whitespace-nowrap flex items-center"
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
                    {formatCents(acc.balanceCents, currency, false, hideValues)}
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
                      {formatCents(card.usedCents, currency, false, hideValues)}
                    </span>
                    {card.usedCents > 0 && (
                      <button
                        type="button"
                        onClick={() => onPayCardInvoice(card)}
                        className="min-h-[36px] px-2.5 text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg cursor-pointer transition-colors"
                      >
                        Pagar
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <PiggyBank className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                <h2 className="text-base font-semibold text-slate-900">Metas</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('goals')}
                className="min-h-[40px] px-2 -mr-2 text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer whitespace-nowrap flex items-center"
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
                          {pct}% · {formatCents(goal.currentCents, currency, false, hideValues)}
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${pct}%` }} />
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
