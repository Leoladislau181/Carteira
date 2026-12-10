import { ArrowDownLeft, ArrowUpRight, PiggyBank, Plus } from 'lucide-react';
import { formatCents, formatFullDateBR } from '../../lib/format';
import type { CurrencyCode, WalletGoal } from '../../types/wallet';

interface GoalsViewProps {
  currency: CurrencyCode;
  hideValues: boolean;
  goals: WalletGoal[];
  onAddGoal: () => void;
  onEditGoal: (goal: WalletGoal) => void;
  onMoveFunds: (goal: WalletGoal, direction: 'deposit' | 'withdraw') => void;
}

export function GoalsView({
  currency,
  hideValues,
  goals,
  onAddGoal,
  onEditGoal,
  onMoveFunds,
}: GoalsViewProps) {
  const totalSavedCents = goals.reduce((sum, g) => sum + g.currentCents, 0);
  const totalTargetCents = goals.reduce((sum, g) => sum + g.targetCents, 0);

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Metas e caixinhas</h2>
          <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
            Total reservado: {formatCents(totalSavedCents, currency, false, hideValues)}
            {totalTargetCents > 0 ? ` de ${formatCents(totalTargetCents, currency, false, hideValues)}` : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={onAddGoal}
          className="min-h-[44px] sm:min-h-[38px] inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Nova meta
        </button>
      </div>

      {goals.length === 0 ? (
        <div className="surface-card rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <PiggyBank className="w-5 h-5 text-slate-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-slate-900">Nenhuma meta criada ainda</p>
              <p className="text-xs text-slate-500 mt-1">
                Organize sua reserva de emergência, viagens ou projetos com metas dedicadas.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onAddGoal}
            className="min-h-[44px] w-full sm:w-auto px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            Criar primeira meta
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
          {goals.map((goal) => {
            const pct = Math.min(100, Math.round((goal.currentCents / goal.targetCents) * 100));
            const remainingCents = Math.max(0, goal.targetCents - goal.currentCents);
            const radius = 22;
            const circumference = 2 * Math.PI * radius;
            const strokeDashoffset = circumference - (pct / 100) * circumference;

            return (
              <div
                key={goal.id}
                className="surface-card rounded-2xl p-5 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
                        <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56" aria-hidden="true">
                          <circle
                            cx="28"
                            cy="28"
                            r={radius}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="4.5"
                            className="text-slate-100"
                          />
                          <circle
                            cx="28"
                            cy="28"
                            r={radius}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="4.5"
                            strokeLinecap="round"
                            strokeDasharray={circumference}
                            strokeDashoffset={strokeDashoffset}
                            className={pct >= 100 ? 'text-emerald-500' : 'text-indigo-600'}
                          />
                        </svg>
                        <span className="absolute text-[11px] font-mono tabular-nums font-semibold text-slate-900">
                          {pct}%
                        </span>
                      </div>

                      <div className="min-w-0">
                        <h3 className="text-base font-semibold text-slate-900 truncate">{goal.name}</h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {goal.deadline ? `Prazo: ${formatFullDateBR(goal.deadline)}` : 'Sem prazo definido'}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onEditGoal(goal)}
                      className="min-h-[36px] px-2 -mr-2 text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer shrink-0"
                    >
                      Editar
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xl font-display font-semibold font-mono tabular-nums text-slate-900">
                        {formatCents(goal.currentCents, currency, false, hideValues)}
                      </span>
                      <span className="text-xs font-mono tabular-nums text-slate-500">
                        meta {formatCents(goal.targetCents, currency, false, hideValues)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 font-mono tabular-nums">
                      {remainingCents === 0
                        ? 'Objetivo concluído'
                        : `Faltam ${formatCents(remainingCents, currency, false, hideValues)}`}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onMoveFunds(goal, 'deposit')}
                    className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <ArrowDownLeft className="w-3.5 h-3.5" />
                    Guardar
                  </button>
                  <button
                    type="button"
                    onClick={() => onMoveFunds(goal, 'withdraw')}
                    disabled={goal.currentCents <= 0}
                    className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    Resgatar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
