import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  Coffee,
  Flame,
  Gift,
  HelpCircle,
  MapPin,
  Minus,
  Phone,
  Plus,
  ShoppingBag,
  Sparkles,
  UserPlus,
  Users,
  Zap,
} from 'lucide-react';
import {
  BAR_MENU,
  FAQ_ITEMS,
  SUBSCRIPTION_PLANS,
  TRANSFORMATION_STORIES,
} from '@/data/mockData';
import { useApp } from '@/context/AppContext';
import { useTelegram } from '@/hooks/useTelegram';
import { formatUzs } from '@/utils/format';
import { computeMembershipMetrics } from '@/utils/membership';

interface HomePageProps {
  onOpenTrial: () => void;
  onOpenRegister: () => void;
}

const CLUB_ZONES = [
  {
    id: 'z-1',
    title: 'Kardio & Cycling Zali',
    subtitle: 'Yugurish yo‘laklari va spinning',
    image: '/images/cardio-zone.jpg',
    tag: 'Kardio',
  },
  {
    id: 'z-2',
    title: 'Boks va Jangsar Zali',
    subtitle: 'Professional qoplar va ring',
    image: '/images/boxing-ring.jpg',
    tag: 'Boks',
  },
  {
    id: 'z-3',
    title: 'Yoga & Pilates Studiya',
    subtitle: 'Yorug‘ va sokin tiklanish hududi',
    image: '/images/yoga-studio.jpg',
    tag: 'Zen',
  },
  {
    id: 'z-4',
    title: 'Smart Shkafcha & Sauna',
    subtitle: 'Elektron qulf va toza sochiqlar',
    image: '/images/locker-pass.jpg',
    tag: 'VIP',
  },
];

export const HomePage: React.FC<HomePageProps> = ({
  onOpenTrial,
  onOpenRegister,
}) => {
  const { user, isInTelegram, hapticImpact, hapticSelection, setMainButton } =
    useTelegram();
  const {
    membership,
    registeredProfile,
    streak,
    barCart,
    barOrders,
    selectedPlanId,
    setSelectedPlanId,
    isProcessingPayment,
    purchasePlan,
    setActiveTab,
    claimStreakReward,
    updateBarCartQty,
    placeBarOrder,
  } = useApp();

  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0].id);
  const [prepMinutes, setPrepMinutes] = useState<10 | 0>(10);

  const metrics = useMemo(
    () => computeMembershipMetrics(membership),
    [membership],
  );

  const selectedPlan = useMemo(
    () => SUBSCRIPTION_PLANS.find((p) => p.id === selectedPlanId) ?? null,
    [selectedPlanId],
  );

  const cartSummary = useMemo(() => {
    let count = 0;
    let total = 0;
    for (const item of BAR_MENU) {
      const qty = barCart[item.id] || 0;
      count += qty;
      total += qty * item.price;
    }
    return { count, total };
  }, [barCart]);

  useEffect(() => {
    if (!selectedPlan) {
      setMainButton({ visible: false, text: '' }, null);
      return;
    }

    setMainButton(
      {
        visible: true,
        text: `Tarifni rasmiylashtirish — ${selectedPlan.formattedPrice}`,
        disabled: isProcessingPayment,
        progress: isProcessingPayment,
      },
      () => {
        void purchasePlan(selectedPlan);
      },
    );

    return () => {
      setMainButton({ visible: false, text: '' }, null);
    };
  }, [isProcessingPayment, purchasePlan, selectedPlan, setMainButton]);

  const greetingName = registeredProfile?.firstName
    ? registeredProfile.firstName
    : isInTelegram && user.first_name
      ? user.first_name
      : '';

  const streakPercent = Math.min(
    100,
    Math.round(
      (streak.workoutsCompletedForReward / streak.rewardTargetWorkouts) * 100,
    ),
  );

  return (
    <div className="space-y-6">
      {/* Salomlashuv */}
      <header className="flex items-center justify-between gap-3">
        <div>
          <p className="flex items-center gap-1 text-xs font-medium text-zinc-500">
            <MapPin className="h-3.5 w-3.5 text-emerald-600" />
            <span>Toshkent • 06:00 – 23:00</span>
          </p>
          <h1 className="mt-0.5 text-2xl font-extrabold tracking-tight text-zinc-900">
            {greetingName ? `Salom, ${greetingName}!` : 'Salom!'}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            hapticImpact('light');
            setActiveTab('pass');
          }}
          className="flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-bold text-zinc-800 shadow-sm transition active:scale-95"
        >
          <span
            className={`h-2 w-2 rounded-full ${
              metrics.status === 'active'
                ? 'bg-emerald-500'
                : metrics.status === 'frozen'
                  ? 'bg-sky-500'
                  : 'bg-zinc-400'
            }`}
          />
          <span>
            {metrics.status === 'active'
              ? `${metrics.daysLeft} kun`
              : metrics.status === 'frozen'
                ? 'Muzlatilgan'
                : 'Abonement'}
          </span>
        </button>
      </header>

      {/* Vizual Fitnes Hero Banner (Rasm bilan) */}
      <section className="relative overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-card">
        <div className="relative h-48 w-full overflow-hidden">
          <img
            src="/images/hero-gym.jpg"
            alt="PulseFit zamonaviy fitnes zali"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/85 via-zinc-950/30 to-transparent" />
          <div className="absolute left-3.5 top-3.5 flex items-center gap-1.5">
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-[10.5px] font-extrabold text-zinc-900 shadow-sm">
              🔥 1-mashg‘ulot bepul
            </span>
            <span className="rounded-full bg-emerald-600/95 px-2.5 py-1 text-[10.5px] font-bold text-white">
              4.9 ★ (450+ sharh)
            </span>
          </div>
          <div className="absolute bottom-3.5 left-4 right-4 text-white">
            <h2 className="text-lg font-extrabold leading-tight">
              Kuchli tana, sog‘lom hayot — bugundan boshlang!
            </h2>
            <p className="mt-1 text-xs text-zinc-200">
              CrossFit, Boks, Yoga, Sauna va shaxsiy murabbiylar bitta klubda.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 p-3.5">
          <button
            type="button"
            onClick={() => {
              hapticImpact('light');
              onOpenTrial();
            }}
            className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 text-xs font-bold text-white shadow-glow transition active:scale-95"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Bepul sinovga yozilish</span>
          </button>
          <button
            type="button"
            onClick={() => {
              hapticImpact('light');
              onOpenRegister();
            }}
            className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-xs font-bold text-zinc-800 transition active:scale-95"
          >
            {registeredProfile ? (
              <>
                <Phone className="h-3.5 w-3.5 text-emerald-600" />
                <span>{registeredProfile.phone}</span>
              </>
            ) : (
              <>
                <UserPlus className="h-3.5 w-3.5 text-emerald-600" />
                <span>A’zo bo‘lish</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* Klub Zonalari Rasmlar Galereyasi */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-zinc-900">
            Klub zonalari va imkoniyatlar
          </h2>
          <button
            type="button"
            onClick={() => setActiveTab('schedule')}
            className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600"
          >
            Jadval <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
          {CLUB_ZONES.map((zone) => (
            <div
              key={zone.id}
              onClick={() => {
                hapticImpact('light');
                setActiveTab('schedule');
              }}
              className="w-[215px] shrink-0 cursor-pointer overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition active:scale-[0.98]"
            >
              <div className="relative h-28 w-full overflow-hidden">
                <img
                  src={zone.image}
                  alt={zone.title}
                  className="h-full w-full object-cover"
                />
                <span className="absolute right-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-extrabold text-zinc-900">
                  {zone.tag}
                </span>
              </div>
              <div className="p-3">
                <p className="text-xs font-extrabold text-zinc-900">
                  {zone.title}
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-500">
                  {zone.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Visit Streak va 12-mashg'ulot bonusi */}
      <section className="rounded-3xl border border-orange-200 bg-gradient-to-br from-orange-50 via-white to-amber-50 p-4 shadow-card">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500 text-white">
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-zinc-900">
                🔥 {streak.weeklyStreak} haftalik uzluksiz mashg‘ulot
              </p>
              <p className="text-[11px] text-zinc-600">
                Bonusgacha: {streak.workoutsCompletedForReward} /{' '}
                {streak.rewardTargetWorkouts} mashg‘ulot
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={claimStreakReward}
            className={`shrink-0 rounded-xl px-3 py-1.5 text-[11px] font-bold transition active:scale-95 ${
              streak.rewardClaimed
                ? 'bg-emerald-100 text-emerald-700'
                : streak.workoutsCompletedForReward >= streak.rewardTargetWorkouts
                  ? 'bg-emerald-600 text-white shadow-glow'
                  : 'border border-orange-200 bg-white text-orange-700'
            }`}
          >
            <span className="inline-flex items-center gap-1">
              <Gift className="h-3.5 w-3.5" />
              {streak.rewardClaimed ? 'Olingan' : 'Bonus'}
            </span>
          </button>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-orange-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-500 transition-all"
            style={{ width: `${streakPercent}%` }}
          />
        </div>
        <p className="mt-1.5 text-[11px] text-zinc-600">
          12 ta mashg‘ulotda Fitnes-Bardan <b>{streak.rewardTitle}</b> bepul beriladi.
        </p>
      </section>

      {/* Abonement tariflari */}
      <section className="space-y-3">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-base font-extrabold text-zinc-900">
              Abonement tariflari
            </h2>
            <p className="text-xs text-zinc-500">
              Tarifni tanlang va bir zumda rasmiylashtiring
            </p>
          </div>
          {selectedPlan && (
            <button
              type="button"
              onClick={() => setSelectedPlanId(null)}
              className="text-xs font-semibold text-zinc-500 underline"
            >
              Bekor qilish
            </button>
          )}
        </div>

        <div className="space-y-3">
          {SUBSCRIPTION_PLANS.map((plan) => {
            const isSelected = selectedPlanId === plan.id;
            return (
              <div
                key={plan.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  hapticSelection();
                  setSelectedPlanId(isSelected ? null : plan.id);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedPlanId(isSelected ? null : plan.id);
                  }
                }}
                className={`cursor-pointer rounded-3xl border p-4 shadow-card transition-all active:scale-[0.99] ${
                  isSelected
                    ? 'border-emerald-600 bg-emerald-50/60 ring-2 ring-emerald-500/20'
                    : 'border-zinc-200 bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-extrabold text-zinc-900">
                        {plan.title}
                      </h3>
                      {plan.badge && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            plan.isPopular
                              ? 'bg-emerald-600 text-white'
                              : 'bg-zinc-100 text-zinc-700'
                          }`}
                        >
                          {plan.badge}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-zinc-500">{plan.subtitle}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-base font-extrabold text-emerald-600">
                      {plan.formattedPrice}
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      {plan.durationMonths} oy • {plan.freezeDaysAllowed} kun muzlatish
                    </p>
                  </div>
                </div>

                <ul className="mt-3 space-y-1.5">
                  {plan.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-center gap-2 text-xs text-zinc-700"
                    >
                      <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                {isSelected && (
                  <div className="mt-3 flex items-center justify-between border-t border-emerald-200 pt-2.5 text-xs font-semibold text-emerald-700">
                    <span className="flex items-center gap-1.5">
                      <Zap className="h-3.5 w-3.5" />
                      Tanlandi
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void purchasePlan(plan);
                      }}
                      className="rounded-xl bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white"
                    >
                      To‘lash
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Fitnes-Bar Oldindan Buyurtma (Rasm bilan) */}
      <section className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-card">
        <div className="relative h-32 w-full overflow-hidden">
          <img
            src="/images/fitness-bar.jpg"
            alt="PulseFit Fitnes-Bar"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/75 via-zinc-950/20 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500 text-white">
                <Coffee className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold">
                  Fitnes-Bar Oldindan Buyurtma
                </h2>
                <p className="text-[11px] text-zinc-200">
                  10 daqiqa oldin buyurtma bering — chiqishingizga tayyor turadi
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-2.5 p-4">
          {BAR_MENU.map((item) => {
            const qty = barCart[item.id] || 0;
            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-2xl border border-zinc-100 bg-zinc-50/80 p-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-xs font-bold text-zinc-900">
                      {item.name}
                    </p>
                    {item.proteinGrams && (
                      <span className="shrink-0 rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                        {item.proteinGrams}g oqsil
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[11px] text-zinc-500">
                    {item.description}
                  </p>
                  <p className="mt-1 text-xs font-extrabold text-zinc-900">
                    {formatUzs(item.price)}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  {qty > 0 ? (
                    <>
                      <button
                        type="button"
                        onClick={() => updateBarCartQty(item.id, -1)}
                        className="flex h-8 w-8 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700"
                        aria-label="Kamaytirish"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-5 text-center text-xs font-bold text-zinc-900">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateBarCartQty(item.id, 1)}
                        className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-600 text-white"
                        aria-label="Qo‘shish"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => updateBarCartQty(item.id, 1)}
                      className="rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-bold text-zinc-800 transition active:scale-95"
                    >
                      + Qo‘shish
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {cartSummary.count > 0 && (
            <div className="space-y-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPrepMinutes(10)}
                  className={`inline-flex flex-1 items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-bold ${
                    prepMinutes === 10
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white text-zinc-700'
                  }`}
                >
                  <Clock className="h-3 w-3" />
                  10 daqiqada tayyor
                </button>
                <button
                  type="button"
                  onClick={() => setPrepMinutes(0)}
                  className={`flex-1 rounded-xl py-1.5 text-[11px] font-bold ${
                    prepMinutes === 0
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white text-zinc-700'
                  }`}
                >
                  Hozir tayyorlash
                </button>
              </div>
              <button
                type="button"
                onClick={() => void placeBarOrder(prepMinutes)}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 text-xs font-bold text-white active:scale-[0.98]"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>
                  Buyurtma berish ({cartSummary.count}) —{' '}
                  {formatUzs(cartSummary.total)}
                </span>
              </button>
            </div>
          )}

          {barOrders.length > 0 && (
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-3 text-xs">
              <p className="font-bold text-zinc-900">
                Oxirgi bar buyurtmasi: {barOrders[0].id}
              </p>
              <p className="mt-0.5 text-[11px] text-zinc-600">
                {barOrders[0].items.map((i) => `${i.name} ×${i.qty}`).join(', ')} •{' '}
                <span className="font-bold text-emerald-700">
                  {barOrders[0].prepMinutes === 10
                    ? '10 daqiqada barda tayyor turadi'
                    : 'Barda tayyor'}
                </span>
              </p>
            </div>
          )}
        </div>
      </section>

      {/* O'zgarishlar Galereyasi (Before / After) */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-emerald-600" />
          <h2 className="text-base font-extrabold text-zinc-900">
            O‘zgarishlar Galereyasi (Before / After)
          </h2>
        </div>

        <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
          {TRANSFORMATION_STORIES.map((story) => (
            <article
              key={story.id}
              className="w-[270px] shrink-0 rounded-3xl border border-zinc-200 bg-white p-4 shadow-card"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-700">
                  {story.resultBadge}
                </span>
                <span className="text-[11px] font-semibold text-zinc-400">
                  {story.durationLabel}
                </span>
              </div>

              <h3 className="mt-2.5 text-sm font-extrabold text-zinc-900">
                {story.memberName}
              </h3>
              <p className="text-[11px] font-medium text-emerald-600">
                {story.program}
              </p>

              <div className="mt-3 grid grid-cols-2 gap-2 text-center text-[11px]">
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-2">
                  <p className="font-bold uppercase text-zinc-400">Oldin</p>
                  <p className="mt-0.5 font-bold text-zinc-700">
                    {story.beforeStats}
                  </p>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-2">
                  <p className="font-bold uppercase text-emerald-600">Keyin</p>
                  <p className="mt-0.5 font-bold text-emerald-900">
                    {story.afterStats}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-zinc-600">
                «{story.story}»
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Tez-tez so'raladigan savollar (FAQ) */}
      <section className="space-y-2.5">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-emerald-600" />
          <h2 className="text-base font-extrabold text-zinc-900">
            Tez-tez so‘raladigan savollar (FAQ)
          </h2>
        </div>

        <div className="space-y-2">
          {FAQ_ITEMS.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div
                key={faq.id}
                className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => {
                    hapticSelection();
                    setOpenFaqId(isOpen ? null : faq.id);
                  }}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-xs font-bold text-zinc-900"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform ${
                      isOpen ? 'rotate-180 text-emerald-600' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-zinc-100 bg-zinc-50/70 px-4 py-3 text-xs leading-relaxed text-zinc-600">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
