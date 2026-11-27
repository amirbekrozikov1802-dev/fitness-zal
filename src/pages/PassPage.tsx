import React, { useMemo } from 'react';
import {
  BatteryCharging,
  CalendarClock,
  Lock,
  LockOpen,
  Play,
  Snowflake,
  Sparkles,
} from 'lucide-react';
import { QrPassCard } from '@/components/QrPassCard';
import { useApp } from '@/context/AppContext';
import { useTelegram } from '@/hooks/useTelegram';
import { formatDateUz } from '@/utils/format';
import { computeMembershipMetrics } from '@/utils/membership';

const LOCKER_OPTIONS = ['B-42', 'B-18', 'A-07'];

export const PassPage: React.FC = () => {
  const { user, isInTelegram, hapticImpact } = useTelegram();
  const {
    membership,
    registeredProfile,
    locker,
    freezeMyMembership,
    unfreezeMyMembership,
    simulateCheckIn,
    toggleLockerLock,
    changeLockerNumber,
    setActiveTab,
  } = useApp();

  const metrics = useMemo(() => computeMembershipMetrics(membership), [membership]);
  const fullName = registeredProfile
    ? `${registeredProfile.firstName} ${registeredProfile.lastName}`
    : isInTelegram && user.first_name
      ? `${user.first_name}${user.last_name ? ` ${user.last_name}` : ''}`
      : 'Klub a’zosi';

  if (metrics.status === 'none' || metrics.status === 'expired') {
    return (
      <div className="space-y-5">
        <header>
          <h1 className="text-xl font-extrabold text-zinc-900">Mening QR-kartam</h1>
          <p className="mt-0.5 text-xs text-zinc-500">
            Zalga kirish, shkafcha va abonementni boshqarish
          </p>
        </header>

        <div className="flex flex-col items-center rounded-3xl border border-zinc-200 bg-white px-6 py-10 text-center shadow-card">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-400">
            <Lock className="h-8 w-8" />
          </div>
          <h2 className="mt-4 text-base font-extrabold text-zinc-900">
            Faol abonement topilmadi
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">
            Turniketdan kirish uchun avval «Asosiy» sahifadan o‘zingizga mos tarifni
            tanlab faollashtiring.
          </p>
          <button
            type="button"
            onClick={() => {
              hapticImpact('light');
              setActiveTab('home');
            }}
            className="mt-5 inline-flex h-11 items-center gap-2 rounded-2xl bg-emerald-600 px-5 text-xs font-bold text-white shadow-glow active:scale-95"
          >
            <Sparkles className="h-4 w-4" />
            <span>Tariflarni ko‘rish</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-xl font-extrabold text-zinc-900">Mening QR-kartam</h1>
        <p className="mt-0.5 text-xs text-zinc-500">
          Turniket skaneri, elektron shkafcha va muzlatish boshqaruvi
        </p>
      </header>

      <QrPassCard
        userId={user.id}
        userName={fullName}
        qrSeed={membership.qrSeed}
        planTitle={membership.planTitle}
        isFrozen={metrics.status === 'frozen'}
        onSimulateCheckIn={simulateCheckIn}
      />

      {/* Elektron Shkafcha (Locker) Boshqaruvi */}
      <section className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-card">
        <div className="relative h-24 w-full overflow-hidden">
          <img
            src="/images/locker-pass.jpg"
            alt="Elektron shkafcha"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/75 via-zinc-950/20 to-transparent" />
          <span className="absolute bottom-2.5 left-4 text-xs font-extrabold text-white">
            Smart Shkafcha Tizimi
          </span>
        </div>
        <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                locker.isLocked
                  ? 'bg-zinc-900 text-white'
                  : 'bg-emerald-600 text-white'
              }`}
            >
              {locker.isLocked ? (
                <Lock className="h-5 w-5" />
              ) : (
                <LockOpen className="h-5 w-5" />
              )}
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-zinc-900">
                Elektron Shkafcha № {locker.lockerNumber}
              </h2>
              <p className="text-[11px] text-zinc-500">{locker.zone}</p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2 py-0.5 text-[10.5px] font-semibold text-zinc-600">
            <BatteryCharging className="h-3.5 w-3.5 text-emerald-600" />
            {locker.batteryPercent}%
          </span>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex gap-1.5">
            {LOCKER_OPTIONS.map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => changeLockerNumber(num)}
                className={`rounded-xl border px-2.5 py-1.5 text-[11px] font-bold ${
                  locker.lockerNumber === num
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-600'
                }`}
              >
                {num}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={toggleLockerLock}
            className={`flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-bold text-white transition active:scale-95 ${
              locker.isLocked ? 'bg-emerald-600 shadow-glow' : 'bg-zinc-900'
            }`}
          >
            {locker.isLocked ? (
              <>
                <LockOpen className="h-3.5 w-3.5" />
                <span>Qulfni ochish</span>
              </>
            ) : (
              <>
                <Lock className="h-3.5 w-3.5" />
                <span>Qulflash</span>
              </>
            )}
          </button>
        </div>
        </div>
      </section>

      {/* Abonement holati */}
      <section className="rounded-3xl border border-zinc-200 bg-white p-4 shadow-card">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-zinc-500">Joriy tarif</p>
            <h2 className="text-base font-extrabold text-zinc-900">
              {membership.planTitle} Abonement
            </h2>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              metrics.status === 'frozen'
                ? 'bg-sky-50 text-sky-700'
                : 'bg-emerald-50 text-emerald-700'
            }`}
          >
            {metrics.status === 'frozen' ? 'Muzlatilgan' : 'Faol'}
          </span>
        </div>

        <div className="mt-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-zinc-500">Qolgan muddat</span>
            <span className="font-bold text-zinc-900">
              {metrics.daysLeft} / {metrics.totalDays} kun
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-100">
            <div
              className={`h-full rounded-full transition-all ${
                metrics.status === 'frozen' ? 'bg-sky-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${metrics.progressPercent}%` }}
            />
          </div>
          <div className="flex items-center justify-between pt-1 text-[11px] text-zinc-500">
            <span className="flex items-center gap-1">
              <CalendarClock className="h-3.5 w-3.5 text-zinc-400" />
              Tugash sanasi: {formatDateUz(membership.expiresAt)}
            </span>
          </div>
        </div>
      </section>

      {/* Muzlatish (Freeze) */}
      <section className="rounded-3xl border border-zinc-200 bg-white p-4 shadow-card">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
            <Snowflake className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-zinc-900">
              Abonementni muzlatish
            </h3>
            <p className="text-xs text-zinc-500">
              Qolgan limit: {metrics.freezeDaysRemaining} /{' '}
              {membership.freezeDaysAllowed} kun
            </p>
          </div>
        </div>

        {metrics.status === 'frozen' && membership.frozenUntil ? (
          <div className="mt-3 space-y-3">
            <div className="rounded-2xl border border-sky-200 bg-sky-50 p-3 text-xs text-sky-900">
              Abonementingiz{' '}
              <span className="font-bold">
                {formatDateUz(membership.frozenUntil)}
              </span>{' '}
              gacha muzlatilgan.
            </div>
            <button
              type="button"
              onClick={unfreezeMyMembership}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 text-xs font-bold text-white shadow-glow active:scale-[0.98]"
            >
              <Play className="h-4 w-4 fill-white" />
              <span>Muzlatishni bekor qilish</span>
            </button>
          </div>
        ) : (
          <div className="mt-3 space-y-2.5">
            <p className="text-xs text-zinc-500">
              Safarga ketsangiz abonementni vaqtincha to‘xtatib qo‘ying — tugash
              sanasi avtomatik uzaytiriladi.
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={metrics.freezeDaysRemaining < 7}
                onClick={() => freezeMyMembership(7)}
                className="flex h-11 items-center justify-center gap-1.5 rounded-2xl border border-sky-200 bg-sky-50 text-xs font-bold text-sky-700 transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Snowflake className="h-3.5 w-3.5" />
                <span>7 kunga muzlatish</span>
              </button>
              <button
                type="button"
                disabled={metrics.freezeDaysRemaining < 14}
                onClick={() => freezeMyMembership(14)}
                className="flex h-11 items-center justify-center gap-1.5 rounded-2xl border border-sky-200 bg-sky-50 text-xs font-bold text-sky-700 transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Snowflake className="h-3.5 w-3.5" />
                <span>14 kunga muzlatish</span>
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
