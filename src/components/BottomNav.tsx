import React from 'react';
import { CalendarDays, Dumbbell, Home, QrCode, UserRound } from 'lucide-react';
import type { TabId } from '@/types/models';
import { useTelegram } from '@/hooks/useTelegram';

interface BottomNavProps {
  activeTab: TabId;
  onChange: (tab: TabId) => void;
  bookedCount: number;
  hasMainButtonOffset?: boolean;
}

const NAV_ITEMS: {
  id: TabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'home', label: 'Asosiy', icon: Home },
  { id: 'schedule', label: 'Jadval', icon: CalendarDays },
  { id: 'coach', label: 'Trening', icon: Dumbbell },
  { id: 'pass', label: 'Karta', icon: QrCode },
  { id: 'profile', label: 'Profil', icon: UserRound },
];

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onChange,
  bookedCount,
  hasMainButtonOffset = false,
}) => {
  const { hapticSelection } = useTelegram();

  return (
    <nav
      aria-label="Asosiy navigatsiya"
      style={{
        bottom: hasMainButtonOffset ? '64px' : '0px',
        paddingBottom: hasMainButtonOffset ? '0px' : 'var(--tg-safe-bottom)',
      }}
      className="fixed inset-x-0 z-30 mx-auto max-w-[430px] border-t border-zinc-200 bg-white/95 backdrop-blur-xl transition-all duration-200"
    >
      <div className="grid grid-cols-5 px-1.5 py-1.5">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                if (id !== activeTab) {
                  hapticSelection();
                  onChange(id);
                }
              }}
              className={`relative flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1.5 text-[10.5px] font-semibold transition-all active:scale-95 ${
                isActive
                  ? 'text-emerald-600'
                  : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              {isActive && (
                <span className="absolute top-1 h-1 w-5 rounded-full bg-emerald-600" />
              )}
              <div className="relative">
                <Icon
                  className={`h-5 w-5 ${
                    isActive ? 'stroke-[2.3]' : 'stroke-[1.8]'
                  }`}
                />
                {id === 'schedule' && bookedCount > 0 && (
                  <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-orange-500 px-1 text-[9.5px] font-bold text-white">
                    {bookedCount}
                  </span>
                )}
              </div>
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
