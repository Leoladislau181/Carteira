import { useEffect, useState, type FormEvent } from 'react';
import { formatCentsInput, parseCurrencyToCents, todayISO } from '../lib/format';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  TRANSFER_CATEGORIES,
  VALIDATION_LIMITS,
  type TransactionType,
  type WalletAccount,
  type WalletCard,
  type WalletTransaction,
} from '../types/wallet';
import { Modal } from './Modal';

interface TransactionModalProps {
  open: boolean;
  transaction: WalletTransaction | null;
  initialType?: TransactionType;
  initialCardId?: string;
  accounts: WalletAccount[];
  cards: WalletCard[];
  onClose: () => void;
  onSave: (data: {
    type: TransactionType;
    description: string;
    amountCents: number;
    category: string;
    date: string;
    accountId: string;
    toAccountId: string;
    cardId: string;
    notes: string;
  }) => Promise<void>;
  onDelete?: (tx: WalletTransaction) => Promise<void>;
}

export function TransactionModal({
  open,
  transaction,
  initialType,
  initialCardId,
  accounts,
  cards,
  onClose,
  onSave,
  onDelete,
}: TransactionModalProps) {
  const [type, setType] = useState<TransactionType>('expense');
  const [description, setDescription] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [category, setCategory] = useState<string>(EXPENSE_CATEGORIES[0]);
  const [date, setDate] = useState(todayISO());
  const [paymentSource, setPaymentSource] = useState<'account' | 'card'>('account');
  const [accountId, setAccountId] = useState('');
  const [toAccountId, setToAccountId] = useState('');
  const [cardId, setCardId] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const creditCards = cards.filter((c) => c.mode === 'credit');

  useEffect(() => {
    if (!open) return;
    if (transaction) {
      setType(transaction.type);
      setDescription(transaction.description);
      setAmountInput(formatCentsInput(transaction.amountCents));
      setCategory(transaction.category);
      setDate(transaction.date);
      setPaymentSource(transaction.cardId ? 'card' : 'account');
      setAccountId(transaction.accountId || accounts[0]?.id || '');
      setToAccountId(transaction.toAccountId || accounts[1]?.id || '');
      setCardId(transaction.cardId || creditCards[0]?.id || '');
      setNotes(transaction.notes);
    } else {
      const startType: TransactionType = initialCardId ? 'expense' : initialType ?? 'expense';
      setType(startType);
      setDescription('');
      setAmountInput('');
      setCategory(
        startType === 'income'
          ? INCOME_CATEGORIES[0]
          : startType === 'transfer'
            ? TRANSFER_CATEGORIES[0]
            : EXPENSE_CATEGORIES[0],
      );
      setDate(todayISO());
      setPaymentSource(initialCardId ? 'card' : accounts.length > 0 ? 'account' : 'card');
      setAccountId(accounts[0]?.id ?? '');
      setToAccountId(accounts[1]?.id ?? '');
      setCardId(initialCardId || creditCards[0]?.id || '');
      setNotes('');
    }
    setError(null);
  }, [open, transaction, initialType, initialCardId, accounts, cards]);

  function handleTypeChange(nextType: TransactionType) {
    setType(nextType);
    if (nextType === 'income') {
      setCategory(INCOME_CATEGORIES[0]);
      setPaymentSource('account');
    } else if (nextType === 'expense') {
      setCategory(EXPENSE_CATEGORIES[0]);
    } else {
      setCategory(TRANSFER_CATEGORIES[0]);
      setPaymentSource('account');
      if (!toAccountId || toAccountId === accountId) {
        const other = accounts.find((a) => a.id !== accountId);
        setToAccountId(other?.id ?? '');
      }
    }
  }

  const categoriesForType =
    type === 'income'
      ? INCOME_CATEGORIES
      : type === 'expense'
        ? EXPENSE_CATEGORIES
        : TRANSFER_CATEGORIES;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanDesc = description.trim();
    if (!cleanDesc) {
      setError('Informe uma descrição para o lançamento.');
      return;
    }

    const amountCents = parseCurrencyToCents(amountInput);
    if (amountCents <= 0 || amountCents > VALIDATION_LIMITS.MAX_CENTS) {
      setError('Informe um valor válido maior que zero.');
      return;
    }

    if (type === 'income' && !accountId) {
      setError('Selecione a conta que recebeu a entrada.');
      return;
    }

    if (type === 'expense') {
      if (paymentSource === 'account' && !accountId) {
        setError('Selecione a conta utilizada ou mude para cartão de crédito.');
        return;
      }
      if (paymentSource === 'card' && !cardId) {
        setError('Selecione o cartão de crédito utilizado.');
        return;
      }
    }

    if (type === 'transfer') {
      if (!accountId || !toAccountId || accountId === toAccountId) {
        setError('Selecione duas contas diferentes para a transferência.');
        return;
      }
    }

    setSaving(true);
    setError(null);
    try {
      await onSave({
        type,
        description: cleanDesc.slice(0, VALIDATION_LIMITS.MAX_DESC_LEN),
        amountCents,
        category: category.slice(0, VALIDATION_LIMITS.MAX_CATEGORY_LEN),
        date,
        accountId: type === 'expense' && paymentSource === 'card' ? '' : accountId,
        toAccountId: type === 'transfer' ? toAccountId : '',
        cardId: type === 'expense' && paymentSource === 'card' ? cardId : '',
        notes: notes.trim().slice(0, VALIDATION_LIMITS.MAX_NOTES_LEN),
      });
      onClose();
    } catch {
      setError('Não foi possível registrar o lançamento.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!transaction || !onDelete) return;
    setSaving(true);
    try {
      await onDelete(transaction);
      onClose();
    } catch {
      setError('Não foi possível excluir o lançamento.');
    } finally {
      setSaving(false);
    }
  }

  const missingPrereqs = accounts.length === 0 && (type !== 'expense' || creditCards.length === 0);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={transaction ? 'Editar lançamento' : 'Novo lançamento'}
      subtitle="Os saldos de contas e faturas são recalculados automaticamente."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => handleTypeChange('expense')}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              type === 'expense' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Saída
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange('income')}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              type === 'income' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Entrada
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange('transfer')}
            disabled={accounts.length < 2}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer disabled:opacity-40 ${
              type === 'transfer' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Transferência
          </button>
        </div>

        {missingPrereqs && (
          <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3">
            Cadastre primeiro uma conta bancária ou um cartão de crédito para registrar lançamentos.
          </p>
        )}

        <div>
          <label htmlFor="tx-desc" className="block text-xs font-medium text-slate-700 mb-1.5">
            Descrição
          </label>
          <input
            id="tx-desc"
            type="text"
            required
            maxLength={VALIDATION_LIMITS.MAX_DESC_LEN}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ex.: Mercado, Salário, Pix para reserva"
            className="w-full px-3 py-2 min-h-[44px] text-base sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="tx-amount" className="block text-xs font-medium text-slate-700 mb-1.5">
              Valor
            </label>
            <input
              id="tx-amount"
              type="text"
              inputMode="decimal"
              required
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              placeholder="0,00"
              className="w-full px-3 py-2 min-h-[44px] text-base sm:text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600"
            />
          </div>

          <div>
            <label htmlFor="tx-date" className="block text-xs font-medium text-slate-700 mb-1.5">
              Data
            </label>
            <input
              id="tx-date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 min-h-[44px] text-base sm:text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600"
            />
          </div>
        </div>

        <div>
          <label htmlFor="tx-cat" className="block text-xs font-medium text-slate-700 mb-1.5">
            Categoria
          </label>
          <select
            id="tx-cat"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 min-h-[44px] text-base sm:text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600"
          >
            {categoriesForType.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {type === 'expense' && (
          <div className="space-y-3">
            <span className="block text-xs font-medium text-slate-700">Meio de pagamento</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPaymentSource('account')}
                disabled={accounts.length === 0}
                className={`py-2 px-3 text-xs font-medium rounded-lg border transition-colors cursor-pointer disabled:opacity-40 ${
                  paymentSource === 'account'
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                Conta / Débito / Pix
              </button>
              <button
                type="button"
                onClick={() => setPaymentSource('card')}
                disabled={creditCards.length === 0}
                className={`py-2 px-3 text-xs font-medium rounded-lg border transition-colors cursor-pointer disabled:opacity-40 ${
                  paymentSource === 'card'
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                Cartão de Crédito
              </button>
            </div>

            {paymentSource === 'account' ? (
              <select
                aria-label="Conta de pagamento"
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="w-full px-3 py-2 min-h-[44px] text-base sm:text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} ({acc.institution})
                  </option>
                ))}
              </select>
            ) : (
              <select
                aria-label="Cartão de crédito"
                value={cardId}
                onChange={(e) => setCardId(e.target.value)}
                className="w-full px-3 py-2 min-h-[44px] text-base sm:text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600"
              >
                {creditCards.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} (•••• {c.last4})
                  </option>
                ))}
              </select>
            )}
          </div>
        )}

        {type === 'income' && (
          <div>
            <label htmlFor="tx-acc-in" className="block text-xs font-medium text-slate-700 mb-1.5">
              Conta de destino
            </label>
            <select
              id="tx-acc-in"
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="w-full px-3 py-2 min-h-[44px] text-base sm:text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600"
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name} ({acc.institution})
                </option>
              ))}
            </select>
          </div>
        )}

        {type === 'transfer' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="tx-from" className="block text-xs font-medium text-slate-700 mb-1.5">
                Conta de origem
              </label>
              <select
                id="tx-from"
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="w-full px-3 py-2 min-h-[44px] text-base sm:text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="tx-to" className="block text-xs font-medium text-slate-700 mb-1.5">
                Conta de destino
              </label>
              <select
                id="tx-to"
                value={toAccountId}
                onChange={(e) => setToAccountId(e.target.value)}
                className="w-full px-3 py-2 min-h-[44px] text-base sm:text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        <div>
          <label htmlFor="tx-notes" className="block text-xs font-medium text-slate-700 mb-1.5">
            Observações (opcional)
          </label>
          <textarea
            id="tx-notes"
            rows={2}
            maxLength={VALIDATION_LIMITS.MAX_NOTES_LEN}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Detalhes adicionais, número de parcela ou comprovante"
            className="w-full px-3 py-2 min-h-[44px] text-base sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 resize-none"
          />
        </div>

        {error && (
          <p className="text-xs text-red-700" role="alert">
            {error}
          </p>
        )}

        <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
          {transaction && onDelete ? (
            <button
              type="button"
              onClick={handleDelete}
              disabled={saving}
              className="px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              Excluir lançamento
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving || missingPrereqs}
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Salvando...' : 'Salvar lançamento'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
