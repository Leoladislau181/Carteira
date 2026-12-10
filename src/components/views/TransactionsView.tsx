import { useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Download, Plus, Search } from 'lucide-react';
import { exportTransactionsCSV, formatCents, formatDateBR, formatFullDateBR } from '../../lib/format';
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
  accounts: WalletAccount[];
  cards: WalletCard[];
  transactions: WalletTransaction[];
  onAddTransaction: () => void;
  onEditTransaction: (tx: WalletTransaction) => void;
}

export function TransactionsView({
  currency,
  selectedMonth,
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

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (onlySelectedMonth && !tx.date.startsWith(selectedMonth)) return false;
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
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
  }, [transactions, onlySelectedMonth, selectedMonth, typeFilter, sourceFilter, search]);

  const totalFilteredIn = filtered
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amountCents, 0);
  const totalFilteredOut = filtered
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amountCents, 0);

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto no-scrollbar">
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
                className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 flex-1 sm:flex-initial ${
                  typeFilter === tab.value
                    ? 'bg-white text-slate-900 shadow-sm'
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
              className={`min-h-[40px] px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap flex-1 sm:flex-initial ${
                onlySelectedMonth
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {onlySelectedMonth ? 'Somente mês selecionado' : 'Todo o histórico'}
            </button>

            <button
              type="button"
              onClick={() => exportTransactionsCSV(filtered, accounts, cards, currency)}
              disabled={filtered.length === 0}
              className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40"
            >
              <Download className="w-3.5 h-3.5" />
              Exportar CSV
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-7 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por descrição, categoria ou observação..."
              className="w-full min-h-[44px] pl-9 pr-3 py-2 text-base sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
            />
          </div>

          <div className="md:col-span-5">
            <select
              aria-label="Filtrar por conta ou cartão"
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 text-base sm:text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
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
        </div>

        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <span>
            {filtered.length} {filtered.length === 1 ? 'lançamento' : 'lançamentos'}
          </span>
          <div className="flex items-center gap-3 font-mono tabular-nums">
            <span>
              Entradas: <strong className="text-emerald-700">{formatCents(totalFilteredIn, currency)}</strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>
              Saídas: <strong className="text-slate-900">{formatCents(totalFilteredOut, currency)}</strong>
            </span>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-8 sm:p-10 text-center space-y-3">
            <p className="text-sm text-slate-600">
              Nenhum lançamento corresponde aos filtros atuais.
            </p>
            <button
              type="button"
              onClick={onAddTransaction}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Registrar lançamento
            </button>
          </div>
        ) : (
          <>
            {/* Mobile stacked tap-list (no horizontal scroll) */}
            <div className="md:hidden divide-y divide-slate-100">
              {filtered.map((tx) => {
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
                    className="w-full min-h-[64px] px-4 py-3 flex items-center justify-between gap-3 text-left active:bg-slate-50 transition-colors cursor-pointer"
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
                          {tx.category} · {sourceLabel} · {formatDateBR(tx.date)}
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

            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                    <th className="py-3 px-5">Data</th>
                    <th className="py-3 px-4">Descrição</th>
                    <th className="py-3 px-4">Categoria</th>
                    <th className="py-3 px-4">Conta / Cartão</th>
                    <th className="py-3 px-5 text-right">Valor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filtered.map((tx) => {
                    const sourceLabel = tx.cardId
                      ? cardMap.get(tx.cardId) ?? 'Cartão'
                      : tx.type === 'transfer'
                        ? `${accountMap.get(tx.accountId) ?? 'Origem'} → ${accountMap.get(tx.toAccountId) ?? 'Destino'}`
                        : accountMap.get(tx.accountId) ?? 'Conta';

                    return (
                      <tr
                        key={tx.id}
                        onClick={() => onEditTransaction(tx)}
                        className="hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <td className="py-3 px-5 font-mono tabular-nums text-xs text-slate-500 whitespace-nowrap">
                          {formatFullDateBR(tx.date)}
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-medium text-slate-900">{tx.description}</p>
                          {tx.notes && <p className="text-xs text-slate-500 truncate max-w-xs">{tx.notes}</p>}
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                          {tx.category}
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                          {sourceLabel}
                        </td>
                        <td
                          className={`py-3 px-5 text-right font-mono tabular-nums font-medium whitespace-nowrap ${
                            tx.type === 'income'
                              ? 'text-emerald-700'
                              : tx.type === 'transfer'
                                ? 'text-slate-600'
                                : 'text-slate-900'
                          }`}
                        >
                          {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : ''}
                          {formatCents(tx.amountCents, currency)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
