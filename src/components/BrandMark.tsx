import { useState } from 'react';
import { Wallet } from 'lucide-react';

interface BrandMarkProps {
  size?: 'sm' | 'md';
}

export function BrandMark({ size = 'md' }: BrandMarkProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const boxSize = size === 'sm' ? 'w-7 h-7' : 'w-8 h-8';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      {!imgFailed ? (
        <img
          src="/src/assets/images/carteira_app_icon_1796924676127.jpg"
          alt="Ícone Carteira"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`${boxSize} rounded-lg object-cover border border-slate-200 shrink-0`}
        />
      ) : (
        <span
          className={`${boxSize} rounded-lg bg-emerald-900 text-amber-200 flex items-center justify-center shrink-0`}
          aria-hidden="true"
        >
          <Wallet className="w-4 h-4" />
        </span>
      )}
      <span className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">Carteira</span>
    </span>
  );
}
