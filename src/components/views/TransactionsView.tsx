import { useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Download, Plus, Search, X } from 'lucide-react';
import { groupTransactionsByDate } from '../../lib/dateGrouping';
import { exportTransactionsCSV, formatCents } from '../../lib/format';
import type {
  CurrencyCode,
  TransactionType,
  WalletAccount,
  WalletCard,
  WalletTransaction,
} from '../../types/wallet';

interface TransactionsViewProps {
  currency: CurrencyCode;
  selectedMonth: string;
  hideValues: boolean;
  categoryFilter: string;
  onCategoryFilterChange: (category: string) => void;
  accounts: WalletAccount[];
  cards: WalletCard[];
  transactions: WalletTransaction[];
  onAddTransaction: () => void;
  onEditTransaction: (tx: WalletTransaction) => void;
}

export function TransactionsView({
  currency,
  selectedMonth,
  hideValues,
  categoryFilter,
  onCategoryFilterChange,
  accounts,
  cards,
  transactions,
  onAddTransaction,
  onEditTransaction,
}: TransactionsViewProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [onlySelectedMonth, setOnlySelectedMonth] = useState(true);

  const accountMap = useMemo(() => new Map(accounts.map((a) => [a.id, a.name])), [accounts]);
  const cardMap = useMemo(() => new Map(cards.map((c) => [c.id, `${c.name} •••• ${c.last4}`])), [cards]);

  const availableCategories = useMemo(() => {
    const set = new Set<string>();
    for (const tx of transactions) set.add(tx.category);
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [transactions]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (onlySelectedMonth && !tx.date.startsWith(selectedMonth)) return false;
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
      if (sourceFilter !== 'all') {
        if (sourceFilter.startsWith('acc:')) {
          const id = sourceFilter.slice(4);
          if (tx.accountId !== id && tx.toAccountId !== id) return false;
        } else if (sourceFilter.startsWith('card:')) {
          const id = sourceFilter.slice(5);
          if (tx.cardId !== id) return false;
        }
      }
      if (q) {
        const hay = `${tx.description} ${tx.category} ${tx.notes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [transactions, onlySelectedMonth, selectedMonth, typeFilter, categoryFilter, sourceFilter, search]);

  const groupedByDate = useMemo(() => groupTransactionsByDate(filtered), [filtered]);

  const totalFilteredIn = filtered
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amountCents, 0);
  const totalFilteredOut = filtered
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amountCents, 0);

  return (
    <div className="space-y-5">
      <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100/90 rounded-xl overflow-x-auto no-scrollbar">
            {(
              [
                { value: 'all', label: 'Todos' },
                { value: 'income', label: 'Entradas' },
                { value: 'expense', label: 'Saídas' },
                { value: 'transfer', label: 'Transferências' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setTypeFilter(tab.value)}
                className={`min-h-[38px] px-3.5 py-1.5 text-xs font-medium rounded-lg transition-all cursor-pointer whitespace-nowrap shrink-0 flex-1 sm:flex-initial ${
                  typeFilter === tab.value
                    ? 'bg-white text-indigo-700 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlySelectedMonth((v) => !v)}
              className={`min-h-[40px] px-3.5 py-1.5 text-xs font-medium rounded-xl border transition-colors cursor-pointer whitespace-nowrap flex-1 sm:flex-initial ${
                onlySelectedMonth
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {onlySelectedMonth ? 'Somente mês selecionado' : 'Todo o histórico'}
            </button>

            <button
              type="button"
              onClick={() => exportTransactionsCSV(filtered, accounts, cards, currency)}
              disabled={filtered.length === 0}
              className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40"
            >
              <Download className="w-3.5 h-3.5" />
              Exportar CSV
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar descrição ou nota..."
              className="w-full min-h-[44px] pl-10 pr-3 py-2 text-base sm:text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600"
            />
          </div>

          <div className="md:col-span-4">
            <select
              aria-label="Filtrar por conta ou cartão"
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 text-base sm:text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600"
            >
              <option value="all">Todas as contas e cartões</option>
              {accounts.map((acc) => (
                <option key={acc.id} value={`acc:${acc.id}`}>
                  Conta: {acc.name}
                </option>
              ))}
              {cards.map((card) => (
                <option key={card.id} value={`card:${card.id}`}>
                  Cartão: {card.name} (•••• {card.last4})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filtrar por categoria"
              value={categoryFilter}
              onChange={(e) => onCategoryFilterChange(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 text-base sm:text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600"
            >
              <option value="all">Todas as categorias</option>
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span>
              {filtered.length} {filtered.length === 1 ? 'lançamento' : 'lançamentos'}
            </span>
            {categoryFilter !== 'all' && (
              <button
                type="button"
                onClick={() => onCategoryFilterChange('all')}
                className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-700 font-medium cursor-pointer"
              >
                <span aria-hidden="true">·</span>
                <span>Categoria: {categoryFilter}</span>
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-3 font-mono tabular-nums">
            <span>
              Entradas:{' '}
              <strong className="text-emerald-600">
                {formatCents(totalFilteredIn, currency, false, hideValues)}
              </strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>
              Saídas:{' '}
              <strong className="text-slate-900">
                {formatCents(totalFilteredOut, currency, false, hideValues)}
              </strong>
            </span>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="surface-card rounded-2xl p-8 sm:p-10 text-center space-y-3">
          <p className="text-sm text-slate-600">
            Nenhum lançamento corresponde aos filtros atuais.
          </p>
          <button
            type="button"
            onClick={onAddTransaction}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Registrar lançamento
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {groupedByDate.map((group) => (
            <section key={group.date} className="surface-card rounded-2xl overflow-hidden">
              <div className="px-4 sm:px-6 py-2.5 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">{group.label}</span>
                <span className="text-slate-400 font-mono tabular-nums">
                  {group.items.length} {group.items.length === 1 ? 'movimento' : 'movimentos'}
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {group.items.map((tx) => {
                  const sourceLabel = tx.cardId
                    ? cardMap.get(tx.cardId) ?? 'Cartão'
                    : tx.type === 'transfer'
                      ? `${accountMap.get(tx.accountId) ?? 'Origem'} → ${accountMap.get(tx.toAccountId) ?? 'Destino'}`
                      : accountMap.get(tx.accountId) ?? 'Conta';

                  return (
                    <button
                      key={tx.id}
                      type="button"
                      onClick={() => onEditTransaction(tx)}
                      className="w-full min-h-[64px] px-4 sm:px-6 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50/90 active:bg-slate-100/70 transition-colors cursor-pointer"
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
                            {tx.category} · {sourceLabel}
                            {tx.notes ? ` · ${tx.notes}` : ''}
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
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
