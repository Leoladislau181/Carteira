import { useEffect, useState, type FormEvent } from 'react';
import { formatCentsInput, parseCurrencyToCents } from '../lib/format';
import {
  CARD_BRAND_LABELS,
  VALIDATION_LIMITS,
  type CardBrand,
  type CardMode,
  type CardTheme,
  type WalletAccount,
  type WalletCard,
} from '../types/wallet';
import { Modal } from './Modal';

interface CardModalProps {
  open: boolean;
  card: WalletCard | null;
  accounts: WalletAccount[];
  onClose: () => void;
  onSave: (data: {
    name: string;
    brand: CardBrand;
    mode: CardMode;
    last4: string;
    limitCents: number;
    usedCents?: number;
    closingDay: number;
    dueDay: number;
    linkedAccountId: string;
    theme: CardTheme;
  }) => Promise<void>;
  onDelete?: (card: WalletCard) => Promise<void>;
}

const THEMES: { value: CardTheme; label: string }[] = [
  { value: 'obsidian', label: 'Grafite Escuro' },
  { value: 'emerald', label: 'Verde Esmeralda' },
  { value: 'titanium', label: 'Titânio' },
  { value: 'navy', label: 'Azul Marinho' },
];

export function CardModal({ open, card, accounts, onClose, onSave, onDelete }: CardModalProps) {
  const [name, setName] = useState('');
  const [brand, setBrand] = useState<CardBrand>('mastercard');
  const [mode, setMode] = useState<CardMode>('credit');
  const [last4, setLast4] = useState('');
  const [limitInput, setLimitInput] = useState('5000,00');
  const [usedInput, setUsedInput] = useState('0,00');
  const [closingDay, setClosingDay] = useState(5);
  const [dueDay, setDueDay] = useState(12);
  const [linkedAccountId, setLinkedAccountId] = useState('');
  const [theme, setTheme] = useState<CardTheme>('obsidian');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (card) {
      setName(card.name);
      setBrand(card.brand);
      setMode(card.mode);
      setLast4(card.last4);
      setLimitInput(formatCentsInput(card.limitCents));
      setUsedInput(formatCentsInput(card.usedCents));
      setClosingDay(card.closingDay);
      setDueDay(card.dueDay);
      setLinkedAccountId(card.linkedAccountId);
      setTheme(card.theme);
    } else {
      setName('');
      setBrand('mastercard');
      setMode('credit');
      setLast4('');
      setLimitInput('5000,00');
      setUsedInput('0,00');
      setClosingDay(5);
      setDueDay(12);
      setLinkedAccountId(accounts[0]?.id ?? '');
      setTheme('obsidian');
    }
    setError(null);
  }, [open, card, accounts]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanLast4 = last4.replace(/\D/g, '');
    if (!cleanName) {
      setError('Informe um nome para o cartão.');
      return;
    }
    if (!VALIDATION_LIMITS.LAST4_REGEX.test(cleanLast4)) {
      setError('Informe os 4 últimos dígitos numéricos do cartão.');
      return;
    }

    const limitCents = mode === 'credit' ? Math.max(0, parseCurrencyToCents(limitInput)) : 0;
    const usedCents = mode === 'credit' ? Math.max(0, parseCurrencyToCents(usedInput)) : 0;

    setSaving(true);
    setError(null);
    try {
      await onSave({
        name: cleanName.slice(0, VALIDATION_LIMITS.MAX_NAME_LEN),
        brand,
        mode,
        last4: cleanLast4,
        limitCents,
        usedCents: card ? undefined : usedCents,
        closingDay: Math.min(31, Math.max(1, Number(closingDay) || 1)),
        dueDay: Math.min(31, Math.max(1, Number(dueDay) || 1)),
        linkedAccountId,
        theme,
      });
      onClose();
    } catch {
      setError('Não foi possível salvar o cartão.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!card || !onDelete) return;
    setSaving(true);
    try {
      await onDelete(card);
      onClose();
    } catch {
      setError('Não foi possível excluir o cartão.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={card ? 'Editar cartão' : 'Novo cartão'}
      subtitle="Cadastre cartões de crédito ou débito para acompanhar limites e faturas."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => setMode('credit')}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              mode === 'credit' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Cartão de Crédito
          </button>
          <button
            type="button"
            onClick={() => setMode('debit')}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              mode === 'debit' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Cartão de Débito
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="card-name" className="block text-xs font-medium text-slate-700 mb-1.5">
              Apelido do cartão
            </label>
            <input
              id="card-name"
              type="text"
              required
              maxLength={VALIDATION_LIMITS.MAX_NAME_LEN}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex.: Ultravioleta, Itaú Black"
              className="w-full px-3 py-2 min-h-[44px] text-base sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
            />
          </div>

          <div>
            <label htmlFor="card-last4" className="block text-xs font-medium text-slate-700 mb-1.5">
              4 últimos dígitos
            </label>
            <input
              id="card-last4"
              type="text"
              inputMode="numeric"
              maxLength={4}
              required
              value={last4}
              onChange={(e) => setLast4(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="4821"
              className="w-full px-3 py-2 min-h-[44px] text-base sm:text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="card-brand" className="block text-xs font-medium text-slate-700 mb-1.5">
              Bandeira
            </label>
            <select
              id="card-brand"
              value={brand}
              onChange={(e) => setBrand(e.target.value as CardBrand)}
              className="w-full px-3 py-2 min-h-[44px] text-base sm:text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
            >
              {(Object.keys(CARD_BRAND_LABELS) as CardBrand[]).map((key) => (
                <option key={key} value={key}>
                  {CARD_BRAND_LABELS[key]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="card-theme" className="block text-xs font-medium text-slate-700 mb-1.5">
              Acabamento visual
            </label>
            <select
              id="card-theme"
              value={theme}
              onChange={(e) => setTheme(e.target.value as CardTheme)}
              className="w-full px-3 py-2 min-h-[44px] text-base sm:text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
            >
              {THEMES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {mode === 'credit' && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="card-limit" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Limite total
                </label>
                <input
                  id="card-limit"
                  type="text"
                  inputMode="decimal"
                  value={limitInput}
                  onChange={(e) => setLimitInput(e.target.value)}
                  className="w-full px-3 py-2 min-h-[44px] text-base sm:text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
                />
              </div>
              {!card && (
                <div>
                  <label htmlFor="card-used" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Fatura já utilizada
                  </label>
                  <input
                    id="card-used"
                    type="text"
                    inputMode="decimal"
                    value={usedInput}
                    onChange={(e) => setUsedInput(e.target.value)}
                    className="w-full px-3 py-2 min-h-[44px] text-base sm:text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="card-close" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Dia de fechamento
                </label>
                <input
                  id="card-close"
                  type="number"
                  min={1}
                  max={31}
                  value={closingDay}
                  onChange={(e) => setClosingDay(Number(e.target.value))}
                  className="w-full px-3 py-2 min-h-[44px] text-base sm:text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
                />
              </div>
              <div>
                <label htmlFor="card-due" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Dia de vencimento
                </label>
                <input
                  id="card-due"
                  type="number"
                  min={1}
                  max={31}
                  value={dueDay}
                  onChange={(e) => setDueDay(Number(e.target.value))}
                  className="w-full px-3 py-2 min-h-[44px] text-base sm:text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
                />
              </div>
            </div>
          </>
        )}

        <div>
          <label htmlFor="card-account" className="block text-xs font-medium text-slate-700 mb-1.5">
            Conta associada para pagamento (opcional)
          </label>
          <select
            id="card-account"
            value={linkedAccountId}
            onChange={(e) => setLinkedAccountId(e.target.value)}
            className="w-full px-3 py-2 min-h-[44px] text-base sm:text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
          >
            <option value="">Sem conta vinculada</option>
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.name} ({acc.institution})
              </option>
            ))}
          </select>
        </div>

        {error && (
          <p className="text-xs text-red-700" role="alert">
            {error}
          </p>
        )}

        <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
          {card && onDelete ? (
            <button
              type="button"
              onClick={handleDelete}
              disabled={saving}
              className="px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              Excluir cartão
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
              {saving ? 'Salvando...' : 'Salvar cartão'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
