import { useEffect, useState, type FormEvent } from 'react';
import { formatCents, formatCentsInput, parseCurrencyToCents } from '../lib/format';
import { VALIDATION_LIMITS, type CurrencyCode, type WalletAccount, type WalletGoal } from '../types/wallet';
import { Modal } from './Modal';

interface GoalModalProps {
  open: boolean;
  goal: WalletGoal | null;
  onClose: () => void;
  onSave: (data: { name: string; targetCents: number; currentCents?: number; deadline: string }) => Promise<void>;
  onDelete?: (goal: WalletGoal) => Promise<void>;
}

export function GoalModal({ open, goal, onClose, onSave, onDelete }: GoalModalProps) {
  const [name, setName] = useState('');
  const [targetInput, setTargetInput] = useState('10000,00');
  const [currentInput, setCurrentInput] = useState('0,00');
  const [deadline, setDeadline] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (goal) {
      setName(goal.name);
      setTargetInput(formatCentsInput(goal.targetCents));
      setCurrentInput(formatCentsInput(goal.currentCents));
      setDeadline(goal.deadline);
    } else {
      setName('');
      setTargetInput('10000,00');
      setCurrentInput('0,00');
      setDeadline('');
    }
    setError(null);
  }, [open, goal]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setError('Informe o nome da meta.');
      return;
    }
    const targetCents = parseCurrencyToCents(targetInput);
    const currentCents = Math.max(0, parseCurrencyToCents(currentInput));
    if (targetCents <= 0 || targetCents > VALIDATION_LIMITS.MAX_CENTS) {
      setError('Informe um objetivo válido maior que zero.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSave({
        name: cleanName.slice(0, VALIDATION_LIMITS.MAX_NAME_LEN),
        targetCents,
        currentCents: goal ? undefined : currentCents,
        deadline,
      });
      onClose();
    } catch {
      setError('Não foi possível salvar a meta.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!goal || !onDelete) return;
    setSaving(true);
    try {
      await onDelete(goal);
      onClose();
    } catch {
      setError('Não foi possível excluir a meta.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={goal ? 'Editar meta' : 'Nova meta'}
      subtitle="Defina objetivos de reserva, viagens ou patrimônio."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="goal-name" className="block text-xs font-medium text-slate-700 mb-1.5">
            Nome da meta
          </label>
          <input
            id="goal-name"
            type="text"
            required
            maxLength={VALIDATION_LIMITS.MAX_NAME_LEN}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex.: Reserva de Emergência, Viagem"
            className="w-full px-3 py-2 min-h-[44px] text-base sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="goal-target" className="block text-xs font-medium text-slate-700 mb-1.5">
              Valor objetivo
            </label>
            <input
              id="goal-target"
              type="text"
              inputMode="decimal"
              required
              value={targetInput}
              onChange={(e) => setTargetInput(e.target.value)}
              className="w-full px-3 py-2 min-h-[44px] text-base sm:text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
            />
          </div>

          {!goal && (
            <div>
              <label htmlFor="goal-current" className="block text-xs font-medium text-slate-700 mb-1.5">
                Valor já reservado
              </label>
              <input
                id="goal-current"
                type="text"
                inputMode="decimal"
                value={currentInput}
                onChange={(e) => setCurrentInput(e.target.value)}
                className="w-full px-3 py-2 min-h-[44px] text-base sm:text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              />
            </div>
          )}
        </div>

        <div>
          <label htmlFor="goal-deadline" className="block text-xs font-medium text-slate-700 mb-1.5">
            Prazo desejado (opcional)
          </label>
          <input
            id="goal-deadline"
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="w-full px-3 py-2 min-h-[44px] text-base sm:text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
          />
        </div>

        {error && (
          <p className="text-xs text-red-700" role="alert">
            {error}
          </p>
        )}

        <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
          {goal && onDelete ? (
            <button
              type="button"
              onClick={handleDelete}
              disabled={saving}
              className="px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              Excluir meta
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
              {saving ? 'Salvando...' : 'Salvar meta'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

interface GoalMoveModalProps {
  open: boolean;
  goal: WalletGoal | null;
  direction: 'deposit' | 'withdraw';
  accounts: WalletAccount[];
  currency: CurrencyCode;
  onClose: () => void;
  onConfirm: (
    goal: WalletGoal,
    account: WalletAccount | null,
    amountCents: number,
    direction: 'deposit' | 'withdraw',
  ) => Promise<void>;
}

export function GoalMoveModal({
  open,
  goal,
  direction,
  accounts,
  currency,
  onClose,
  onConfirm,
}: GoalMoveModalProps) {
  const [accountId, setAccountId] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setAccountId(accounts[0]?.id ?? '');
    setAmountInput('');
    setError(null);
  }, [open, accounts]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!goal) return;
    const amountCents = parseCurrencyToCents(amountInput);
    if (amountCents <= 0) {
      setError('Informe um valor maior que zero.');
      return;
    }
    if (direction === 'withdraw' && amountCents > goal.currentCents) {
      setError('O valor de resgate não pode exceder o total guardado nesta meta.');
      return;
    }

    const account = accounts.find((a) => a.id === accountId) ?? null;
    setSaving(true);
    setError(null);
    try {
      await onConfirm(goal, account, amountCents, direction);
      onClose();
    } catch {
      setError('Não foi possível movimentar os recursos da meta.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={direction === 'deposit' ? 'Guardar na meta' : 'Resgatar da meta'}
      subtitle={goal ? `${goal.name} · Guardado: ${formatCents(goal.currentCents, currency)}` : undefined}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="goal-move-amount" className="block text-xs font-medium text-slate-700 mb-1.5">
            Valor
          </label>
          <input
            id="goal-move-amount"
            type="text"
            inputMode="decimal"
            required
            value={amountInput}
            onChange={(e) => setAmountInput(e.target.value)}
            placeholder="0,00"
            className="w-full px-3 py-2 min-h-[44px] text-base sm:text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
          />
        </div>

        <div>
          <label htmlFor="goal-move-acc" className="block text-xs font-medium text-slate-700 mb-1.5">
            {direction === 'deposit' ? 'Debitar da conta (opcional)' : 'Creditar na conta (opcional)'}
          </label>
          <select
            id="goal-move-acc"
            value={accountId}
            onChange={(e) => setAccountId(e.target.value)}
            className="w-full px-3 py-2 min-h-[44px] text-base sm:text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
          >
            <option value="">Apenas atualizar saldo da meta</option>
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.name} ({formatCents(acc.balanceCents, currency)})
              </option>
            ))}
          </select>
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
            {saving ? 'Confirmando...' : direction === 'deposit' ? 'Guardar valor' : 'Confirmar resgate'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
