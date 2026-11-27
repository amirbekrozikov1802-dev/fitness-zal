import React from 'react';
import { Loader2 } from 'lucide-react';
import { useTelegram } from '@/hooks/useTelegram';

export const MainButtonBar: React.FC = () => {
  const { isInTelegram, mainButtonState, triggerMainButtonClick } = useTelegram();

  if (isInTelegram || !mainButtonState.visible) {
    return null;
  }

  return (
    <div
      style={{ paddingBottom: 'var(--tg-safe-bottom)' }}
      className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[430px] border-t border-zinc-200 bg-white/95 px-4 py-2.5 backdrop-blur-xl"
    >
      <button
        type="button"
        disabled={mainButtonState.disabled || mainButtonState.progress}
        onClick={triggerMainButtonClick}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-bold text-white shadow-glow transition active:scale-[0.98] disabled:opacity-60"
      >
        {mainButtonState.progress && <Loader2 className="h-4 w-4 animate-spin" />}
        <span>{mainButtonState.text}</span>
      </button>
    </div>
  );
};
