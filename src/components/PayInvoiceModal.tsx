import { useEffect, useState, type FormEvent } from 'react';
import { formatCents, formatCentsInput, parseCurrencyToCents, todayISO } from '../lib/format';
import type { CurrencyCode, WalletAccount, WalletCard } from '../types/wallet';
import { Modal } from './Modal';

interface PayInvoiceModalProps {
  open: boolean;
  card: WalletCard | null;
  accounts: WalletAccount[];
  currency: CurrencyCode;
  onClose: () => void;
  onConfirm: (card: WalletCard, account: WalletAccount, amountCents: number, date: string) => Promise<void>;
}

export function PayInvoiceModal({
  open,
  card,
  accounts,
  currency,
  onClose,
  onConfirm,
}: PayInvoiceModalProps) {
  const [accountId, setAccountId] = useState('');
  const [amountInput, setAmountInput] = useState('0,00');
  const [date, setDate] = useState(todayISO());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !card) return;
    setAccountId(card.linkedAccountId || accounts[0]?.id || '');
    setAmountInput(formatCentsInput(card.usedCents));
    setDate(todayISO());
    setError(null);
  }, [open, card, accounts]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!card) return;
    const selectedAccount = accounts.find((a) => a.id === accountId);
    if (!selectedAccount) {
      setError('Selecione uma conta para debitar o pagamento.');
      return;
    }
    const amountCents = parseCurrencyToCents(amountInput);
    if (amountCents <= 0) {
      setError('Informe um valor maior que zero.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onConfirm(card, selectedAccount, amountCents, date);
      onClose();
    } catch {
      setError('Não foi possível registrar o pagamento da fatura.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={card ? `Pagar fatura · ${card.name}` : 'Pagar fatura'}
      subtitle="O valor pago será abatido do saldo da conta e do limite utilizado."
    >
      {accounts.length === 0 ? (
        <p className="text-sm text-slate-600">
          Cadastre ao menos uma conta bancária antes de registrar o pagamento da fatura.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {card && (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-xs">
              <span className="text-slate-600">Fatura em aberto (•••• {card.last4})</span>
              <span className="font-mono tabular-nums font-semibold text-slate-900">
                {formatCents(card.usedCents, currency)}
              </span>
            </div>
          )}

          <div>
            <label htmlFor="pay-acc" className="block text-xs font-medium text-slate-700 mb-1.5">
              Conta de origem
            </label>
            <select
              id="pay-acc"
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="w-full px-3 py-2 min-h-[44px] text-base sm:text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name} — {formatCents(acc.balanceCents, currency)}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pay-amount" className="block text-xs font-medium text-slate-700 mb-1.5">
                Valor a pagar
              </label>
              <input
                id="pay-amount"
                type="text"
                inputMode="decimal"
                required
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="w-full px-3 py-2 min-h-[44px] text-base sm:text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              />
            </div>

            <div>
              <label htmlFor="pay-date" className="block text-xs font-medium text-slate-700 mb-1.5">
                Data do pagamento
              </label>
              <input
                id="pay-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 min-h-[44px] text-base sm:text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              />
            </div>
          </div>

          {error && (
            <p className="text-xs text-red-700" role="alert">
              {error}
            </p>
          )}

          <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm font-medium text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Processando...' : 'Confirmar pagamento'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
