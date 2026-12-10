import { useState } from 'react';
import { Download, Share, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Modal } from './Modal';

interface PWAInstallButtonProps {
  variant?: 'inline' | 'full' | 'banner';
  onDismissBanner?: () => void;
}

export function PWAInstallButton({ variant = 'inline', onDismissBanner }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled || (!isInstallable && !isIOS)) {
    return null;
  }

  const handleAction = () => {
    if (isInstallable) {
      void install();
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      {variant === 'banner' ? (
        <div className="surface-card rounded-2xl px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <Smartphone className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 truncate">Instalar Carteira no aparelho</p>
              <p className="text-[11px] text-slate-500 truncate">Acesso direto pela tela inicial</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {onDismissBanner && (
              <button
                type="button"
                onClick={onDismissBanner}
                className="min-h-[40px] px-2.5 text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                Depois
              </button>
            )}
            <button
              type="button"
              onClick={handleAction}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Instalar</span>
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleAction}
          className={`${
            variant === 'full' ? 'w-full justify-center' : ''
          } min-h-[44px] inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shadow-xs`}
        >
          <Download className="w-4 h-4 text-indigo-600 shrink-0" />
          <span>{isIOS ? 'Instalar no iPhone / iPad' : 'Baixar app no aparelho'}</span>
        </button>
      )}

      <Modal
        open={showIOSGuide}
        onClose={() => setShowIOSGuide(false)}
        title="Instalar no iPhone ou iPad"
        subtitle="Adicione o app Carteira diretamente na sua tela de início."
      >
        <div className="space-y-4">
          <ol className="space-y-3 text-sm text-slate-700">
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-900 text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                1
              </span>
              <span>
                No Safari, toque no ícone de <strong>Compartilhar</strong>{' '}
                <Share className="w-3.5 h-3.5 inline-block text-slate-600 -mt-0.5" aria-hidden="true" /> na barra inferior ou superior.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-900 text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                2
              </span>
              <span>
                Role as opções e toque em <strong>Adicionar à Tela de Início</strong>.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-900 text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                3
              </span>
              <span>
                Confirme tocando em <strong>Adicionar</strong> no canto superior direito.
              </span>
            </li>
          </ol>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full min-h-[44px] px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Entendi
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
