import { useState } from 'react';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { ArrowRight, CreditCard, Landmark, ShieldCheck, Wallet } from 'lucide-react';
import { auth } from '../lib/firebase';

export function AuthView() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGoogleSignIn() {
    setLoading(true);
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(auth, provider);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Não foi possível concluir o acesso.';
      if (!message.includes('popup-closed-by-user')) {
        setError('Não foi possível entrar com sua conta Google. Tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <header className="w-full border-b border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
          <span className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            Carteira
          </span>
          <span className="text-sm text-slate-500 whitespace-nowrap shrink-0 hidden sm:inline">
            Contas · Cartões · Fluxo de caixa
          </span>
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="min-h-[40px] px-4 py-2 text-sm font-medium text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            {loading ? 'Conectando...' : 'Entrar'}
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center">
        <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <div className="space-y-3 sm:space-y-4">
              <p className="text-sm font-medium text-emerald-700">
                Controle financeiro pessoal
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-[1.12]">
                Toda a sua vida financeira em uma só carteira.
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                Centralize saldos bancários, faturas de cartões, lançamentos diários e reservas em um painel limpo, com atualização instantânea e acesso protegido pela sua conta Google.
              </p>
            </div>

            <div className="pt-1 space-y-3">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-3 px-6 py-3 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-60"
              >
                <Wallet className="w-4 h-4" />
                <span>{loading ? 'Abrindo login Google...' : 'Entrar com Google'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {error && (
                <p className="text-sm text-red-700" role="alert">
                  {error}
                </p>
              )}
            </div>

            <div className="pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-slate-900 font-medium text-sm">
                  <Landmark className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Contas e Pix</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Saldos sincronizados entre conta corrente, reservas e dinheiro.
                </p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-slate-900 font-medium text-sm">
                  <CreditCard className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Limites e faturas</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Acompanhe gastos por cartão, vencimento e pagamento de fatura.
                </p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-slate-900 font-medium text-sm">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Dados privados</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Registros isolados por usuário com autenticação verificada.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 flex items-stretch">
            <div className="w-full bg-white border border-slate-200 rounded-xl p-5 sm:p-6 lg:p-8 flex flex-col justify-between space-y-5 sm:space-y-6">
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4 sm:pb-5">
                <div>
                  <p className="text-xs text-slate-500">Saldo consolidado</p>
                  <p className="text-2xl sm:text-3xl font-semibold text-slate-900 font-mono tabular-nums mt-1">
                    R$ 31.345,20
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500">Fluxo do mês</p>
                  <p className="text-sm font-medium text-emerald-700 font-mono tabular-nums mt-1">
                    + R$ 5.801,10
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-slate-900 text-white p-4 sm:p-5 space-y-4 sm:space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-200">Ultravioleta</span>
                  <span className="text-xs text-slate-400 font-mono">MASTERCARD</span>
                </div>
                <div className="flex items-center justify-between text-sm font-mono tracking-wider text-slate-300">
                  <span>•••• 4821</span>
                  <span className="text-xs text-slate-400">Vence dia 12</span>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span>Fatura atual</span>
                    <span className="font-mono tabular-nums">R$ 2.348,90</span>
                  </div>
                  <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 w-[16%]" />
                  </div>
                </div>
              </div>

              <div className="divide-y divide-slate-100 text-sm">
                <div className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900 truncate">Salário mensal</p>
                    <p className="text-xs text-slate-500 truncate">Salário · Conta Principal · 05 dez</p>
                  </div>
                  <span className="font-mono tabular-nums font-medium text-emerald-700 whitespace-nowrap shrink-0">
                    + R$ 8.900,00
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900 truncate">Aluguel e condomínio</p>
                    <p className="text-xs text-slate-500 truncate">Moradia · Conta Principal · 08 dez</p>
                  </div>
                  <span className="font-mono tabular-nums font-medium text-slate-900 whitespace-nowrap shrink-0">
                    - R$ 2.450,00
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900 truncate">Supermercado Pão de Açúcar</p>
                    <p className="text-xs text-slate-500 truncate">Alimentação · Ultravioleta · 10 dez</p>
                  </div>
                  <span className="font-mono tabular-nums font-medium text-slate-900 whitespace-nowrap shrink-0">
                    - R$ 648,90
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
