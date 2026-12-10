import { useEffect, useState, type FormEvent } from 'react';
import { formatCentsInput, parseCurrencyToCents } from '../lib/format';
import {
  ACCOUNT_TYPE_LABELS,
  VALIDATION_LIMITS,
  type AccountAccent,
  type AccountType,
  type WalletAccount,
} from '../types/wallet';
import { Modal } from './Modal';

interface AccountModalProps {
  open: boolean;
  account: WalletAccount | null;
  onClose: () => void;
  onSave: (data: {
    name: string;
    institution: string;
    type: AccountType;
    balanceCents: number;
    accent: AccountAccent;
  }) => Promise<void>;
  onDelete?: (account: WalletAccount) => Promise<void>;
}

const ACCENTS: { value: AccountAccent; label: string; dotClass: string }[] = [
  { value: 'emerald', label: 'Esmeralda', dotClass: 'bg-emerald-700' },
  { value: 'slate', label: 'Grafite', dotClass: 'bg-slate-800' },
  { value: 'indigo', label: 'Índigo', dotClass: 'bg-indigo-700' },
  { value: 'amber', label: 'Âmbar', dotClass: 'bg-amber-600' },
  { value: 'rose', label: 'Carmim', dotClass: 'bg-rose-700' },
];

export function AccountModal({ open, account, onClose, onSave, onDelete }: AccountModalProps) {
  const [name, setName] = useState('');
  const [institution, setInstitution] = useState('');
  const [type, setType] = useState<AccountType>('checking');
  const [balanceInput, setBalanceInput] = useState('0,00');
  const [accent, setAccent] = useState<AccountAccent>('emerald');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (account) {
      setName(account.name);
      setInstitution(account.institution);
      setType(account.type);
      setBalanceInput(formatCentsInput(account.balanceCents));
      setAccent(account.accent);
    } else {
      setName('');
      setInstitution('');
      setType('checking');
      setBalanceInput('0,00');
      setAccent('emerald');
    }
    setError(null);
  }, [open, account]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanInst = institution.trim();
    if (!cleanName || !cleanInst) {
      setError('Preencha o nome da conta e a instituição.');
      return;
    }
    const balanceCents = parseCurrencyToCents(balanceInput);
    if (Math.abs(balanceCents) > VALIDATION_LIMITS.MAX_CENTS) {
      setError('O valor informado excede o limite suportado.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSave({
        name: cleanName.slice(0, VALIDATION_LIMITS.MAX_NAME_LEN),
        institution: cleanInst.slice(0, VALIDATION_LIMITS.MAX_NAME_LEN),
        type,
        balanceCents,
        accent,
      });
      onClose();
    } catch {
      setError('Não foi possível salvar a conta. Verifique sua conexão e tente novamente.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!account || !onDelete) return;
    setSaving(true);
    try {
      await onDelete(account);
      onClose();
    } catch {
      setError('Não foi possível excluir a conta.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={account ? 'Editar conta' : 'Nova conta'}
      subtitle="Gerencie contas bancárias, reservas e dinheiro em espécie."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="acc-name" className="block text-xs font-medium text-slate-700 mb-1.5">
            Nome da conta
          </label>
          <input
            id="acc-name"
            type="text"
            required
            maxLength={VALIDATION_LIMITS.MAX_NAME_LEN}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex.: Conta Principal, Reserva CDI"
            className="w-full px-3 py-2 min-h-[44px] text-base sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="acc-inst" className="block text-xs font-medium text-slate-700 mb-1.5">
              Instituição
            </label>
            <input
              id="acc-inst"
              type="text"
              required
              maxLength={VALIDATION_LIMITS.MAX_NAME_LEN}
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              placeholder="Ex.: Nubank, Itaú, Carteira"
              className="w-full px-3 py-2 min-h-[44px] text-base sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
            />
          </div>

          <div>
            <label htmlFor="acc-type" className="block text-xs font-medium text-slate-700 mb-1.5">
              Tipo de conta
            </label>
            <select
              id="acc-type"
              value={type}
              onChange={(e) => setType(e.target.value as AccountType)}
              className="w-full px-3 py-2 min-h-[44px] text-base sm:text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
            >
              {(Object.keys(ACCOUNT_TYPE_LABELS) as AccountType[]).map((key) => (
                <option key={key} value={key}>
                  {ACCOUNT_TYPE_LABELS[key]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="acc-balance" className="block text-xs font-medium text-slate-700 mb-1.5">
            {account ? 'Saldo atual' : 'Saldo inicial'}
          </label>
          <input
            id="acc-balance"
            type="text"
            inputMode="decimal"
            value={balanceInput}
            onChange={(e) => setBalanceInput(e.target.value)}
            placeholder="0,00"
            className="w-full px-3 py-2 min-h-[44px] text-base sm:text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
          />
        </div>

        <div>
          <span className="block text-xs font-medium text-slate-700 mb-2">Cor identificadora</span>
          <div className="flex flex-wrap gap-2">
            {ACCENTS.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setAccent(item.value)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  accent === item.value
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className={`w-2.5 h-2.5 rounded-full ${item.dotClass}`} aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {error && (
          <p className="text-xs text-red-700" role="alert">
            {error}
          </p>
        )}

        <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
          {account && onDelete ? (
            <button
              type="button"
              onClick={handleDelete}
              disabled={saving}
              className="px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              Excluir conta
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
              disabled={saving}
              className="px-4 py-2 text-sm font-medium text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Salvando...' : 'Salvar conta'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
