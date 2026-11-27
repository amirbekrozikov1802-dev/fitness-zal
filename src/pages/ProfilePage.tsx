import React, { useMemo, useState } from 'react';
import {
  BellRing,
  Check,
  ChevronRight,
  Copy,
  Crown,
  Flame,
  Gift,
  History,
  Send,
  Share2,
  Star,
  Trophy,
} from 'lucide-react';
import { TRAINERS, createLeaderboard } from '@/data/mockData';
import { useApp } from '@/context/AppContext';
import { useTelegram } from '@/hooks/useTelegram';
import type { Trainer } from '@/types/models';
import { formatShortDateUz, formatUzs } from '@/utils/format';

interface ProfilePageProps {
  onSelectTrainer: (trainer: Trainer) => void;
  onOpenRegister: () => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  onSelectTrainer,
  onOpenRegister,
}) => {
  const {
    user,
    isInTelegram,
    hapticImpact,
    hapticNotify,
    hapticSelection,
    shareReferral,
  } = useTelegram();
  const {
    visits,
    workouts,
    referral,
    streak,
    registeredProfile,
    ptRequests,
    notificationPrefs,
    toggleNotificationPref,
    sendSmartNotificationPreview,
    showToast,
    incrementReferralDemo,
  } = useApp();
  const [copied, setCopied] = useState(false);
  const [leaderboardTab, setLeaderboardTab] = useState<'visits' | 'km'>('visits');

  const fullName = registeredProfile
    ? `${registeredProfile.firstName} ${registeredProfile.lastName}`
    : isInTelegram && user.first_name
      ? `${user.first_name}${user.last_name ? ` ${user.last_name}` : ''}`
      : 'Klub a’zosi';
  const leaderboard = useMemo(() => {
    const list = createLeaderboard(fullName);
    return [...list].sort((a, b) =>
      leaderboardTab === 'visits'
        ? b.visitsThisMonth - a.visitsThisMonth
        : b.runningKmThisMonth - a.runningKmThisMonth,
    );
  }, [fullName, leaderboardTab]);

  const bookedWorkoutsCount = workouts.filter((w) => w.isUserBooked).length;
  const rawBotUsername = import.meta.env.VITE_BOT_USERNAME || 'zalfit_bot';
  const botUsername = rawBotUsername.replace(/^@+/, '');
  const referralLink = `https://t.me/${botUsername}?start=${referral.code}`;

  const handleInvite = async () => {
    hapticImpact('medium');
    const inviteText = `Men PulseFit zalida shug'ullanyapman! Mening taklifnomam orqali qo'shil va +${referral.bonusPerInviteDays} kun bepul abonement ol: ${referralLink}`;
    const openedInline = shareReferral(inviteText);

    if (!openedInline) {
      try {
        await navigator.clipboard.writeText(referralLink);
        setCopied(true);
        hapticNotify('success');
        showToast('Taklif havolasi nusxalandi!', 'success');
        window.setTimeout(() => setCopied(false), 2000);
      } catch {
        showToast(`Havola: ${referralLink}`, 'info');
      }
      incrementReferralDemo();
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-extrabold text-zinc-900">{fullName}</h1>
          <p className="text-xs text-zinc-500">
            {registeredProfile?.phone
              ? registeredProfile.phone
              : user.username
                ? `@${user.username}`
                : 'Ro‘yxatdan o‘tilmagan'}
          </p>
          <button
            type="button"
            onClick={onOpenRegister}
            className="mt-1 text-[11px] font-bold text-emerald-600 underline"
          >
            {registeredProfile
              ? 'Ma’lumotlarni tahrirlash'
              : 'Ism, familiya va telefon kiritish'}
          </button>
        </div>
        <div className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-bold text-orange-700">
          <Flame className="h-4 w-4 text-orange-500" />
          <span>{streak.weeklyStreak} hafta uzluksiz</span>
        </div>
      </header>

      <section className="grid grid-cols-3 gap-2.5">
        <div className="rounded-2xl border border-zinc-200 bg-white p-3 text-center shadow-sm">
          <p className="text-xl font-extrabold text-emerald-600">{visits.length}</p>
          <p className="mt-0.5 text-[11px] text-zinc-500">Shu oyda tashrif</p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-3 text-center shadow-sm">
          <p className="text-xl font-extrabold text-zinc-900">
            {bookedWorkoutsCount}
          </p>
          <p className="mt-0.5 text-[11px] text-zinc-500">Faol bandlov</p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-3 text-center shadow-sm">
          <p className="text-xl font-extrabold text-orange-500">
            +{referral.bonusDaysEarned}
          </p>
          <p className="mt-0.5 text-[11px] text-zinc-500">Bonus kunlar</p>
        </div>
      </section>

      {/* Zal Reytingi (Leaderboard) */}
      <section className="rounded-3xl border border-zinc-200 bg-white p-4 shadow-card">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Crown className="h-4 w-4 text-amber-500" />
            <h2 className="text-sm font-extrabold text-zinc-900">
              Zal Reytingi (Leaderboard)
            </h2>
          </div>
          <div className="flex rounded-xl bg-zinc-100 p-0.5 text-[10.5px] font-bold">
            <button
              type="button"
              onClick={() => {
                hapticSelection();
                setLeaderboardTab('visits');
              }}
              className={`rounded-lg px-2.5 py-1 ${
                leaderboardTab === 'visits'
                  ? 'bg-white text-zinc-900 shadow-sm'
                  : 'text-zinc-500'
              }`}
            >
              Tashriflar
            </button>
            <button
              type="button"
              onClick={() => {
                hapticSelection();
                setLeaderboardTab('km');
              }}
              className={`rounded-lg px-2.5 py-1 ${
                leaderboardTab === 'km'
                  ? 'bg-white text-zinc-900 shadow-sm'
                  : 'text-zinc-500'
              }`}
            >
              100 km
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {leaderboard.map((row, idx) => (
            <div
              key={row.id}
              className={`flex items-center justify-between rounded-2xl border px-3 py-2.5 text-xs ${
                row.isCurrentUser
                  ? 'border-emerald-300 bg-emerald-50/70'
                  : 'border-zinc-100 bg-zinc-50/70'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-extrabold ${
                    idx === 0
                      ? 'bg-amber-400 text-zinc-950'
                      : idx === 1
                        ? 'bg-zinc-300 text-zinc-900'
                        : idx === 2
                          ? 'bg-orange-300 text-zinc-900'
                          : 'bg-zinc-200 text-zinc-600'
                  }`}
                >
                  {idx + 1}
                </span>
                <div>
                  <p className="font-bold text-zinc-900">
                    {row.name} {row.isCurrentUser ? '(Siz)' : ''}
                  </p>
                  <p className="text-[10.5px] text-zinc-500">
                    🔥 {row.streakWeeks} hafta uzluksiz
                  </p>
                </div>
              </div>
              <span className="font-extrabold text-emerald-700">
                {leaderboardTab === 'visits'
                  ? `${row.visitsThisMonth} marta`
                  : `${row.runningKmThisMonth} km`}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Smart Notifications (Telegram Bot orqali) */}
      <section className="rounded-3xl border border-zinc-200 bg-white p-4 shadow-card">
        <div className="mb-3 flex items-center gap-2">
          <BellRing className="h-4 w-4 text-emerald-600" />
          <h2 className="text-sm font-extrabold text-zinc-900">
            Smart Bot Eslatmalari
          </h2>
        </div>

        <div className="space-y-2.5 text-xs">
          <label className="flex items-center justify-between gap-3 rounded-2xl bg-zinc-50 p-3">
            <div>
              <p className="font-bold text-zinc-900">
                Abonement tugashiga 3 kun qolganda
              </p>
              <p className="text-[11px] text-zinc-500">
                Uzaytirish uchun 15% chegirma taklifi bilan
              </p>
            </div>
            <input
              type="checkbox"
              checked={notificationPrefs.expiryReminder3Days}
              onChange={() => toggleNotificationPref('expiryReminder3Days')}
              className="h-4 w-4 accent-emerald-600"
            />
          </label>

          <label className="flex items-center justify-between gap-3 rounded-2xl bg-zinc-50 p-3">
            <div>
              <p className="font-bold text-zinc-900">
                5 kun zalga kelmaganda motivatsiya
              </p>
              <p className="text-[11px] text-zinc-500">
                «Sizni sog‘indik! Bugun mashg‘ulotga kelasizmi?»
              </p>
            </div>
            <input
              type="checkbox"
              checked={notificationPrefs.inactivityNudge5Days}
              onChange={() => toggleNotificationPref('inactivityNudge5Days')}
              className="h-4 w-4 accent-emerald-600"
            />
          </label>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => void sendSmartNotificationPreview('expiry_3d')}
            className="inline-flex items-center justify-center gap-1 rounded-xl border border-zinc-200 bg-zinc-50 py-2 text-[11px] font-bold text-zinc-800 active:scale-95"
          >
            <Send className="h-3 w-3 text-emerald-600" />
            3-kunlik test
          </button>
          <button
            type="button"
            onClick={() => void sendSmartNotificationPreview('inactive_5d')}
            className="inline-flex items-center justify-center gap-1 rounded-xl border border-zinc-200 bg-zinc-50 py-2 text-[11px] font-bold text-zinc-800 active:scale-95"
          >
            <Send className="h-3 w-3 text-orange-500" />
            5-kunlik test
          </button>
        </div>
      </section>

      {/* Referal */}
      <section className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-4 shadow-card">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <Gift className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h2 className="text-sm font-extrabold text-zinc-900">
              Do‘stingizni taklif qiling — +{referral.bonusPerInviteDays} kun bepul!
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-zinc-600">
              Hozirgacha{' '}
              <span className="font-bold text-emerald-700">
                {referral.invitedCount} nafar
              </span>{' '}
              do‘stingiz qo‘shilgan.
            </p>
          </div>
        </div>

        <div className="mt-3.5 flex gap-2">
          <button
            type="button"
            onClick={() => void handleInvite()}
            className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 text-xs font-bold text-white shadow-glow active:scale-95"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>Telegramda ulashish</span>
          </button>
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(referralLink);
                setCopied(true);
                hapticNotify('success');
                showToast('Referal havola nusxalandi', 'success');
                window.setTimeout(() => setCopied(false), 2000);
              } catch {
                showToast(referralLink, 'info');
              }
            }}
            className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-700 active:scale-95"
            aria-label="Havolani nusxalash"
          >
            {copied ? (
              <Check className="h-4 w-4 text-emerald-600" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </button>
        </div>
      </section>

      {/* Murabbiylar */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-emerald-600" />
            <h2 className="text-base font-extrabold text-zinc-900">
              Murabbiylar jamoasi
            </h2>
          </div>
          <span className="text-[11px] text-zinc-500">Shaxsiy mashg‘ulot</span>
        </div>

        <div className="relative h-28 overflow-hidden rounded-2xl border border-zinc-200">
          <img
            src="/images/trainer-action.jpg"
            alt="Shaxsiy murabbiylar"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-zinc-950/75 via-zinc-950/35 to-transparent" />
          <div className="absolute inset-y-0 left-4 flex flex-col justify-center text-white">
            <p className="text-xs font-bold text-lime-300">1-on-1 Coaching</p>
            <p className="text-sm font-extrabold">
              Maqsadingizga tezroq yeting
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          {TRAINERS.map((trainer) => (
            <button
              key={trainer.id}
              type="button"
              onClick={() => {
                hapticImpact('light');
                onSelectTrainer(trainer);
              }}
              className="flex w-full items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white p-3.5 text-left shadow-sm transition hover:border-emerald-300 active:scale-[0.99]"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${trainer.accentClass} text-sm font-extrabold text-white`}
                >
                  {trainer.initials}
                </div>
                <div>
                  <p className="text-sm font-bold text-zinc-900">{trainer.name}</p>
                  <p className="text-xs text-zinc-500">{trainer.specialty}</p>
                  <div className="mt-1 flex items-center gap-2 text-[11px] text-zinc-500">
                    <span className="flex items-center gap-0.5 font-semibold text-amber-500">
                      <Star className="h-3 w-3 fill-amber-400" />
                      {trainer.rating.toFixed(1)}
                    </span>
                    <span>• {formatUzs(trainer.pricePerSession)}</span>
                  </div>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-zinc-400" />
            </button>
          ))}
        </div>

        {ptRequests.length > 0 && (
          <div className="rounded-2xl border border-zinc-200 bg-white p-3 shadow-sm">
            <p className="mb-2 text-xs font-bold text-zinc-800">
              Yuborilgan shaxsiy mashg‘ulot so‘rovlari
            </p>
            <div className="space-y-1.5">
              {ptRequests.map((req) => (
                <div
                  key={req.id}
                  className="flex items-center justify-between text-xs text-zinc-600"
                >
                  <span>
                    {req.trainerName} ({req.preferredDay}, {req.preferredTime})
                  </span>
                  <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    {req.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Tashriflar tarixi */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-zinc-500" />
          <h2 className="text-base font-extrabold text-zinc-900">
            Tashriflar tarixi
          </h2>
        </div>

        <div className="divide-y divide-zinc-100 rounded-3xl border border-zinc-200 bg-white shadow-card">
          {visits.map((visit) => (
            <div
              key={visit.id}
              className="flex items-center justify-between px-4 py-3 text-xs"
            >
              <div>
                <p className="font-semibold text-zinc-900">{visit.activity}</p>
                <p className="text-[11px] text-zinc-500">{visit.zone}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-zinc-700">
                  {formatShortDateUz(visit.dateISO)}
                </p>
                <p className="text-[11px] text-zinc-400">{visit.time}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
