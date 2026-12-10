import { useState } from 'react';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { ArrowDownLeft, ArrowRight, ArrowUpRight, CreditCard, Landmark, ShieldCheck, Wallet, Wifi } from 'lucide-react';
import { auth } from '../lib/firebase';
import { BrandMark } from './BrandMark';
import { PWAInstallButton } from './PWAInstallButton';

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
    <div className="min-h-screen bg-[#f5f6fa] text-slate-900 flex flex-col">
      <header className="w-full border-b border-slate-200/70 bg-white/90 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
          <BrandMark />
          <span className="text-sm text-slate-500 whitespace-nowrap shrink-0 hidden sm:inline">
            Contas · Cartões · Fluxo de caixa
          </span>
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="min-h-[40px] px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            {loading ? 'Conectando...' : 'Entrar'}
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center">
        <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-7">
            <div className="space-y-4">
              <p className="text-sm font-semibold text-indigo-600">
                Controle financeiro pessoal
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[2.85rem] font-display font-bold tracking-tight text-slate-900 leading-[1.1]">
                Toda a sua vida financeira em uma só carteira.
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                Centralize saldos bancários, faturas de cartões, lançamentos diários e reservas em um painel elegante, com atualização instantânea e acesso protegido pela sua conta Google.
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={loading}
                  className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-3 px-6 py-3 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-600/20 transition-all cursor-pointer disabled:opacity-60"
                >
                  <Wallet className="w-4 h-4" />
                  <span>{loading ? 'Abrindo login Google...' : 'Entrar com Google'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <PWAInstallButton />
              </div>

              {error && (
                <p className="text-sm text-rose-600" role="alert">
                  {error}
                </p>
              )}
            </div>

            <div className="pt-6 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
                  <Landmark className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>Contas e Pix</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Saldos sincronizados entre conta corrente, reservas e dinheiro.
                </p>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
                  <CreditCard className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>Limites e faturas</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Acompanhe gastos por cartão, vencimento e pagamento de fatura.
                </p>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
                  <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>Dados privados</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Registros isolados por usuário com autenticação verificada.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 flex items-stretch">
            <div className="relative w-full surface-card rounded-3xl p-5 sm:p-6 lg:p-7 flex flex-col justify-between space-y-5 overflow-hidden">
              {/* Midnight Sapphire Card Preview */}
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0c1324] via-[#15203b] to-[#0a0f1e] text-white p-5 sm:p-6 space-y-5 shadow-lg shadow-slate-950/15">
                <div
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgba(99,102,241,0.3),transparent_52%)]"
                  aria-hidden="true"
                />

                <div className="relative flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-indigo-200/85">Saldo consolidado</p>
                    <p className="text-2xl sm:text-3xl font-display font-bold text-white font-mono tabular-nums tracking-tight mt-1">
                      R$ 31.345,20
                    </p>
                  </div>
                  <Wifi className="w-4 h-4 text-indigo-200/70 rotate-90 shrink-0" aria-hidden="true" />
                </div>

                <div className="relative pt-3 border-t border-white/10 flex items-center justify-between gap-4 text-xs">
                  <span className="text-slate-300 font-mono">Ultravioleta · •••• 4821</span>
                  <span className="font-mono tabular-nums text-emerald-400 font-medium">
                    + R$ 5.801,10 no mês
                  </span>
                </div>
              </div>

              {/* Clean Metric Pair */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50/90 rounded-2xl p-4 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">Entradas</p>
                    <p className="text-base font-display font-semibold text-emerald-600 font-mono tabular-nums mt-0.5 truncate">
                      R$ 8.900,00
                    </p>
                  </div>
                  <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <ArrowDownLeft className="w-4 h-4" />
                  </span>
                </div>
                <div className="bg-slate-50/90 rounded-2xl p-4 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">Saídas</p>
                    <p className="text-base font-display font-semibold text-slate-900 font-mono tabular-nums mt-0.5 truncate">
                      R$ 3.098,90
                    </p>
                  </div>
                  <span className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>
              </div>

              {/* Example Activity Feed */}
              <div className="divide-y divide-slate-100 text-sm">
                <div className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900 truncate">Salário mensal</p>
                    <p className="text-xs text-slate-500 truncate">Salário · Conta Principal · 05 dez</p>
                  </div>
                  <span className="font-mono tabular-nums font-semibold text-emerald-600 whitespace-nowrap shrink-0">
                    + R$ 8.900,00
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900 truncate">Aluguel e condomínio</p>
                    <p className="text-xs text-slate-500 truncate">Moradia · Conta Principal · 08 dez</p>
                  </div>
                  <span className="font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap shrink-0">
                    - R$ 2.450,00
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900 truncate">Supermercado</p>
                    <p className="text-xs text-slate-500 truncate">Alimentação · Ultravioleta · Hoje</p>
                  </div>
                  <span className="font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap shrink-0">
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
