import { ArrowDownLeft, ArrowUpRight, PiggyBank, Plus } from 'lucide-react';
import { formatCents, formatFullDateBR } from '../../lib/format';
import type { CurrencyCode, WalletGoal } from '../../types/wallet';

interface GoalsViewProps {
  currency: CurrencyCode;
  goals: WalletGoal[];
  onAddGoal: () => void;
  onEditGoal: (goal: WalletGoal) => void;
  onMoveFunds: (goal: WalletGoal, direction: 'deposit' | 'withdraw') => void;
}

export function GoalsView({ currency, goals, onAddGoal, onEditGoal, onMoveFunds }: GoalsViewProps) {
  const totalSavedCents = goals.reduce((sum, g) => sum + g.currentCents, 0);
  const totalTargetCents = goals.reduce((sum, g) => sum + g.targetCents, 0);

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Metas e caixinhas</h2>
          <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
            Total reservado: {formatCents(totalSavedCents, currency)}
            {totalTargetCents > 0 ? ` de ${formatCents(totalTargetCents, currency)}` : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={onAddGoal}
          className="min-h-[44px] sm:min-h-[38px] inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Nova meta
        </button>
      </div>

      {goals.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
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
            className="min-h-[44px] w-full sm:w-auto px-4 py-2 text-xs font-medium text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            Criar primeira meta
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
          {goals.map((goal) => {
            const pct = Math.min(100, Math.round((goal.currentCents / goal.targetCents) * 100));
            const remainingCents = Math.max(0, goal.targetCents - goal.currentCents);

            return (
              <div
                key={goal.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-slate-900 truncate">{goal.name}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {goal.deadline ? `Prazo: ${formatFullDateBR(goal.deadline)}` : 'Sem prazo definido'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onEditGoal(goal)}
                      className="min-h-[36px] px-2 -mr-2 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer shrink-0"
                    >
                      Editar
                    </button>
                  </div>

                  <div className="space-y-2 pt-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xl font-semibold font-mono tabular-nums text-slate-900">
                        {formatCents(goal.currentCents, currency)}
                      </span>
                      <span className="text-xs font-mono tabular-nums text-slate-500">
                        {pct}% de {formatCents(goal.targetCents, currency)}
                      </span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-700 transition-all duration-200"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-500 font-mono tabular-nums">
                      {remainingCents === 0
                        ? 'Objetivo concluído'
                        : `Faltam ${formatCents(remainingCents, currency)}`}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onMoveFunds(goal, 'deposit')}
                    className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <ArrowDownLeft className="w-3.5 h-3.5" />
                    Guardar
                  </button>
                  <button
                    type="button"
                    onClick={() => onMoveFunds(goal, 'withdraw')}
                    disabled={goal.currentCents <= 0}
                    className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40"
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
