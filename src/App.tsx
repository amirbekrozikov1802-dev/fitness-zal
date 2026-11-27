import React, { useState } from 'react';
import { CheckCircle2, ChevronLeft, Dumbbell, UserPlus } from 'lucide-react';
import { AppProvider, useApp } from '@/context/AppContext';
import { useTelegram } from '@/hooks/useTelegram';
import { BottomNav } from '@/components/BottomNav';
import { MainButtonBar } from '@/components/MainButtonBar';
import { ToastContainer } from '@/components/Toast';
import { TrainerModal } from '@/components/TrainerModal';
import { TrialModal } from '@/components/TrialModal';
import { RegistrationModal } from '@/components/RegistrationModal';
import { HomePage } from '@/pages/HomePage';
import { SchedulePage } from '@/pages/SchedulePage';
import { CoachPage } from '@/pages/CoachPage';
import { PassPage } from '@/pages/PassPage';
import { ProfilePage } from '@/pages/ProfilePage';
import type { Trainer } from '@/types/models';

const AppShell: React.FC = () => {
  const {
    user,
    isInTelegram,
    mainButtonState,
    backButtonVisible,
    triggerBackButtonClick,
    hapticImpact,
  } = useTelegram();
  const {
    activeTab,
    setActiveTab,
    workouts,
    toasts,
    dismissToast,
    registeredProfile,
    registerUser,
    requestPersonalTraining,
    requestTrialWorkout,
  } = useApp();

  const [selectedTrainer, setSelectedTrainer] = useState<Trainer | null>(null);
  const [trialOpen, setTrialOpen] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);

  const bookedCount = workouts.filter((w) => w.isUserBooked).length;
  const showBrowserMainOffset = !isInTelegram && mainButtonState.visible;

  const defaultFullName = registeredProfile
    ? `${registeredProfile.firstName} ${registeredProfile.lastName}`.trim()
    : user.first_name
      ? `${user.first_name}${user.last_name ? ` ${user.last_name}` : ''}`
      : '';

  return (
    <div className="min-h-screen bg-zinc-100 text-zinc-900">
      <div className="mx-auto min-h-screen max-w-[430px] bg-slate-50 sm:border-x sm:border-zinc-200 sm:shadow-xl">
        {/* Tepa panel: Chapda brend/orqaga, O'ngda Ro'yxatdan o'tish oynasi tugmasi */}
        <header
          style={{ paddingTop: isInTelegram ? 'var(--tg-safe-top)' : '0px' }}
          className="sticky top-0 z-30 border-b border-zinc-200/90 bg-white/95 backdrop-blur-md"
        >
          <div className="flex h-12 items-center justify-between gap-2 px-4">
            <div className="flex items-center gap-2">
              {backButtonVisible && !isInTelegram ? (
                <button
                  type="button"
                  onClick={triggerBackButtonClick}
                  className="inline-flex items-center gap-1 rounded-xl bg-zinc-100 px-2.5 py-1.5 text-xs font-bold text-emerald-700"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Orqaga
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
                    <Dumbbell className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="text-sm font-extrabold tracking-tight text-zinc-900">
                      PulseFit
                    </span>
                    <span className="ml-1 text-[10px] font-bold uppercase text-emerald-600">
                      Club
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Tepa o'ng qism: Registratsiya tugmasi */}
            <button
              type="button"
              onClick={() => {
                hapticImpact('light');
                setRegisterOpen(true);
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition active:scale-95 ${
                registeredProfile
                  ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'bg-emerald-600 text-white shadow-sm'
              }`}
            >
              {registeredProfile ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="max-w-[130px] truncate">
                    {registeredProfile.firstName} {registeredProfile.lastName}
                  </span>
                </>
              ) : (
                <>
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>Ro‘yxatdan o‘tish</span>
                </>
              )}
            </button>
          </div>
        </header>

        <ToastContainer toasts={toasts} onDismiss={dismissToast} />

        <main
          style={{
            paddingBottom: showBrowserMainOffset ? '156px' : '96px',
          }}
          className="px-4 pt-4"
        >
          {activeTab === 'home' && (
            <HomePage
              onOpenTrial={() => setTrialOpen(true)}
              onOpenRegister={() => setRegisterOpen(true)}
            />
          )}
          {activeTab === 'schedule' && <SchedulePage />}
          {activeTab === 'coach' && <CoachPage />}
          {activeTab === 'pass' && <PassPage />}
          {activeTab === 'profile' && (
            <ProfilePage
              onSelectTrainer={setSelectedTrainer}
              onOpenRegister={() => setRegisterOpen(true)}
            />
          )}
        </main>

        <BottomNav
          activeTab={activeTab}
          onChange={setActiveTab}
          bookedCount={bookedCount}
          hasMainButtonOffset={showBrowserMainOffset}
        />

        <MainButtonBar />

        <TrainerModal
          trainer={selectedTrainer}
          defaultPhone={registeredProfile?.phone}
          onClose={() => setSelectedTrainer(null)}
          onSubmit={requestPersonalTraining}
        />

        <TrialModal
          open={trialOpen}
          defaultName={defaultFullName}
          defaultPhone={registeredProfile?.phone}
          onClose={() => setTrialOpen(false)}
          onSubmit={requestTrialWorkout}
        />

        <RegistrationModal
          open={registerOpen}
          existingProfile={registeredProfile}
          onClose={() => setRegisterOpen(false)}
          onSubmit={registerUser}
        />
      </div>
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

export default App;
