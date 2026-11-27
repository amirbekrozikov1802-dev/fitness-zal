import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  BAR_MENU,
  INITIAL_STREAK,
  SUBSCRIPTION_PLANS,
  createInitialExerciseLogs,
  createInitialLocker,
  createInitialMembership,
  createInitialReferral,
  createInitialVisits,
  createInitialWorkouts,
} from '@/data/mockData';
import {
  createInvoiceOrActivate,
  submitBarOrderApi,
  submitPersonalTrainingLead,
  submitRegistrationApi,
  submitTrialLead,
  triggerSmartNotificationApi,
} from '@/api/client';
import { useTelegram } from '@/hooks/useTelegram';
import type {
  BarOrder,
  ExerciseLogEntry,
  LockerState,
  PersonalTrainingRequest,
  ReferralInfo,
  RegisteredProfile,
  SmartNotificationPrefs,
  StreakState,
  SubscriptionPlan,
  TabId,
  Trainer,
  TrialBookingRequest,
  UserMembership,
  VisitRecord,
  WorkoutCategory,
  WorkoutClass,
} from '@/types/models';
import {
  activatePlanOnMembership,
  freezeMembership,
  unfreezeMembership,
} from '@/utils/membership';

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'error';
}

interface AppContextValue {
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  scheduleCategoryFilter: WorkoutCategory;
  setScheduleCategoryFilter: (cat: WorkoutCategory) => void;
  membership: UserMembership;
  workouts: WorkoutClass[];
  visits: VisitRecord[];
  referral: ReferralInfo;
  streak: StreakState;
  exerciseLogs: ExerciseLogEntry[];
  barCart: Record<string, number>;
  barOrders: BarOrder[];
  locker: LockerState;
  waterConsumedGlasses: number;
  notificationPrefs: SmartNotificationPrefs;
  registeredProfile: RegisteredProfile | null;
  ptRequests: PersonalTrainingRequest[];
  trialRequests: TrialBookingRequest[];
  selectedPlanId: string | null;
  setSelectedPlanId: (id: string | null) => void;
  isProcessingPayment: boolean;
  purchasePlan: (plan: SubscriptionPlan) => Promise<void>;
  toggleWorkoutBooking: (workoutId: string) => void;
  toggleWorkoutReminder: (workoutId: string) => void;
  freezeMyMembership: (days: 7 | 14) => void;
  unfreezeMyMembership: () => void;
  requestPersonalTraining: (
    trainer: Trainer,
    payload: { preferredDay: string; preferredTime: string; goal: string; phone: string },
  ) => Promise<void>;
  requestTrialWorkout: (payload: {
    fullName: string;
    phone: string;
    preferredGoal: string;
  }) => Promise<void>;
  simulateCheckIn: () => void;
  claimStreakReward: () => void;
  addWaterGlass: (delta: 1 | -1) => void;
  addExerciseLog: (entry: Omit<ExerciseLogEntry, 'id' | 'dateISO'>) => void;
  updateBarCartQty: (itemId: string, delta: 1 | -1) => void;
  placeBarOrder: (prepMinutes: 10 | 0) => Promise<void>;
  toggleLockerLock: () => void;
  changeLockerNumber: (lockerNumber: string) => void;
  toggleNotificationPref: (key: keyof SmartNotificationPrefs) => void;
  sendSmartNotificationPreview: (type: 'expiry_3d' | 'inactive_5d') => Promise<void>;
  registerUser: (payload: {
    firstName: string;
    lastName: string;
    phone: string;
  }) => Promise<void>;
  incrementReferralDemo: () => void;
  toasts: ToastMessage[];
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_KEY = 'pulsefit_tma_state_v3_light';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, hapticImpact, hapticNotify, openInvoice } = useTelegram();

  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [scheduleCategoryFilter, setScheduleCategoryFilter] =
    useState<WorkoutCategory>('Hammasi');
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [membership, setMembership] = useState<UserMembership>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.membership) return parsed.membership as UserMembership;
      }
    } catch {
      // ignore
    }
    return createInitialMembership(user.id);
  });

  const [workouts, setWorkouts] = useState<WorkoutClass[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.workouts) && parsed.workouts.length > 0) {
          return parsed.workouts as WorkoutClass[];
        }
      }
    } catch {
      // ignore
    }
    return createInitialWorkouts();
  });

  const [visits, setVisits] = useState<VisitRecord[]>(() => createInitialVisits());
  const [referral, setReferral] = useState<ReferralInfo>(() =>
    createInitialReferral(user.id),
  );
  const [streak, setStreak] = useState<StreakState>(() => INITIAL_STREAK);
  const [exerciseLogs, setExerciseLogs] = useState<ExerciseLogEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.exerciseLogs) && parsed.exerciseLogs.length > 0) {
          return parsed.exerciseLogs as ExerciseLogEntry[];
        }
      }
    } catch {
      // ignore
    }
    return createInitialExerciseLogs();
  });

  const [barCart, setBarCart] = useState<Record<string, number>>({});
  const [barOrders, setBarOrders] = useState<BarOrder[]>([]);
  const [locker, setLocker] = useState<LockerState>(() => createInitialLocker());
  const [waterConsumedGlasses, setWaterConsumedGlasses] = useState<number>(4);
  const [notificationPrefs, setNotificationPrefs] = useState<SmartNotificationPrefs>({
    expiryReminder3Days: true,
    inactivityNudge5Days: true,
    workoutReminder1Hour: true,
  });

  const [registeredProfile, setRegisteredProfile] =
    useState<RegisteredProfile | null>(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.registeredProfile) {
            return parsed.registeredProfile as RegisteredProfile;
          }
        }
      } catch {
        // ignore
      }
      return null;
    });

  const [ptRequests, setPtRequests] = useState<PersonalTrainingRequest[]>([]);
  const [trialRequests, setTrialRequests] = useState<TrialBookingRequest[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          membership,
          workouts,
          exerciseLogs,
          registeredProfile,
        }),
      );
    } catch {
      // ignore
    }
  }, [exerciseLogs, membership, registeredProfile, workouts]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (text: string, tone: ToastMessage['tone'] = 'success') => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 3400);
    },
    [dismissToast],
  );

  const purchasePlan = useCallback(
    async (plan: SubscriptionPlan) => {
      if (isProcessingPayment) return;
      setIsProcessingPayment(true);
      hapticImpact('medium');

      try {
        const resp = await createInvoiceOrActivate(plan);
        if (resp.mode === 'telegram_invoice' && resp.invoiceUrl) {
          const status = await openInvoice(resp.invoiceUrl);
          if (status !== 'paid') {
            hapticNotify('warning');
            showToast('To‘lov bekor qilindi', 'info');
            return;
          }
        }

        const nextMembership =
          resp.membership ?? activatePlanOnMembership(plan, user.id);
        setMembership(nextMembership);
        setSelectedPlanId(null);
        hapticNotify('success');
        showToast(
          `${plan.title} abonementi faollashtirildi! QR-kartangiz tayyor.`,
          'success',
        );
        setActiveTab('pass');
      } finally {
        setIsProcessingPayment(false);
      }
    },
    [hapticImpact, hapticNotify, isProcessingPayment, openInvoice, showToast, user.id],
  );

  const toggleWorkoutBooking = useCallback(
    (workoutId: string) => {
      setWorkouts((prev) => {
        const target = prev.find((w) => w.id === workoutId);
        if (!target) return prev;

        if (!target.isUserBooked && target.bookedSpots >= target.totalSpots) {
          hapticNotify('error');
          showToast('Kechirasiz, ushbu mashg‘ulotda bo‘sh joy qolmadi.', 'error');
          return prev;
        }

        const nextBooked = !target.isUserBooked;
        hapticImpact(nextBooked ? 'medium' : 'light');
        if (nextBooked) {
          hapticNotify('success');
          showToast(
            `${target.title} ga yozildingiz! Bot 1 soat oldin eslatma yuboradi.`,
            'success',
          );
        } else {
          showToast(`${target.title} bandlovi bekor qilindi.`, 'info');
        }

        return prev.map((item) => {
          if (item.id !== workoutId) return item;
          return {
            ...item,
            isUserBooked: nextBooked,
            bookedSpots: nextBooked
              ? Math.min(item.totalSpots, item.bookedSpots + 1)
              : Math.max(0, item.bookedSpots - 1),
          };
        });
      });
    },
    [hapticImpact, hapticNotify, showToast],
  );

  const toggleWorkoutReminder = useCallback(
    (workoutId: string) => {
      hapticImpact('light');
      setWorkouts((prev) =>
        prev.map((item) =>
          item.id === workoutId
            ? { ...item, reminderEnabled: !item.reminderEnabled }
            : item,
        ),
      );
      showToast('Bot eslatma sozlamasi yangilandi', 'info');
    },
    [hapticImpact, showToast],
  );

  const freezeMyMembership = useCallback(
    (days: 7 | 14) => {
      const result = freezeMembership(membership, days);
      if (!result.ok) {
        hapticNotify('error');
        showToast(result.error, 'error');
        return;
      }
      setMembership(result.membership);
      hapticNotify('success');
      showToast(`Abonement ${days} kunga muzlatildi.`, 'success');
    },
    [hapticNotify, membership, showToast],
  );

  const unfreezeMyMembership = useCallback(() => {
    const result = unfreezeMembership(membership);
    if (!result.ok) {
      hapticNotify('error');
      showToast(result.error, 'error');
      return;
    }
    setMembership(result.membership);
    hapticNotify('success');
    showToast('Abonement yana faol holatga qaytarildi!', 'success');
  }, [hapticNotify, membership, showToast]);

  const requestPersonalTraining = useCallback(
    async (
      trainer: Trainer,
      payload: { preferredDay: string; preferredTime: string; goal: string; phone: string },
    ) => {
      await submitPersonalTrainingLead({
        trainerName: trainer.name,
        ...payload,
      });

      const entry: PersonalTrainingRequest = {
        id: `pt_${Date.now()}`,
        trainerId: trainer.id,
        trainerName: trainer.name,
        ...payload,
        createdAt: new Date().toISOString(),
        status: 'yuborildi',
      };
      setPtRequests((prev) => [entry, ...prev]);
      hapticNotify('success');
      showToast(`${trainer.name} bilan mashg‘ulot so‘rovi yuborildi!`, 'success');
    },
    [hapticNotify, showToast],
  );

  const requestTrialWorkout = useCallback(
    async (payload: { fullName: string; phone: string; preferredGoal: string }) => {
      await submitTrialLead(payload);
      const entry: TrialBookingRequest = {
        id: `trial_${Date.now()}`,
        ...payload,
        createdAt: new Date().toISOString(),
      };
      setTrialRequests((prev) => [entry, ...prev]);
      hapticNotify('success');
      showToast('Bepul sinov mashg‘ulotiga arizangiz qabul qilindi!', 'success');
    },
    [hapticNotify, showToast],
  );

  const simulateCheckIn = useCallback(() => {
    if (!membership.isActive || membership.isFrozen) {
      hapticNotify('error');
      showToast('Faol abonement kerak (yoki muzlatishni oching).', 'error');
      return;
    }
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    setVisits((prev) => [
      {
        id: `v_${now.getTime()}`,
        dateISO: now.toISOString(),
        time: `${hh}:${mm}`,
        activity: 'Turniket Check-In (QR)',
        zone: 'Asosiy kirish',
      },
      ...prev,
    ]);
    setStreak((prev) => ({
      ...prev,
      daysSinceLastVisit: 0,
      workoutsCompletedForReward: Math.min(
        prev.rewardTargetWorkouts,
        prev.workoutsCompletedForReward + 1,
      ),
    }));
    hapticNotify('success');
    showToast('QR-kod tasdiqlandi! +1 tashrif streakga qo‘shildi.', 'success');
  }, [hapticNotify, membership.isActive, membership.isFrozen, showToast]);

  const claimStreakReward = useCallback(() => {
    if (streak.workoutsCompletedForReward < streak.rewardTargetWorkouts) {
      hapticNotify('warning');
      showToast(
        `Bonus uchun yana ${
          streak.rewardTargetWorkouts - streak.workoutsCompletedForReward
        } ta mashg‘ulot qoldi.`,
        'info',
      );
      return;
    }
    if (streak.rewardClaimed) {
      showToast('Bonus kuponi allaqachon faollashtirilgan!', 'info');
      return;
    }
    setStreak((prev) => ({ ...prev, rewardClaimed: true }));
    hapticNotify('success');
    showToast(
      `Tabriklaymiz! Fitnes-bardan ${streak.rewardTitle} kuponi faollashdi!`,
      'success',
    );
  }, [hapticNotify, showToast, streak]);

  const addWaterGlass = useCallback(
    (delta: 1 | -1) => {
      hapticImpact('light');
      setWaterConsumedGlasses((prev) => Math.max(0, Math.min(20, prev + delta)));
    },
    [hapticImpact],
  );

  const addExerciseLog = useCallback(
    (entry: Omit<ExerciseLogEntry, 'id' | 'dateISO'>) => {
      const next: ExerciseLogEntry = {
        ...entry,
        id: `log_${Date.now()}`,
        dateISO: new Date().toISOString(),
      };
      setExerciseLogs((prev) => [...prev, next]);
      hapticNotify('success');
      showToast(`${entry.exerciseName}: ${entry.weightKg} kg saqlandi!`, 'success');
    },
    [hapticNotify, showToast],
  );

  const updateBarCartQty = useCallback(
    (itemId: string, delta: 1 | -1) => {
      hapticImpact('light');
      setBarCart((prev) => {
        const nextQty = (prev[itemId] || 0) + delta;
        if (nextQty <= 0) {
          const copy = { ...prev };
          delete copy[itemId];
          return copy;
        }
        return { ...prev, [itemId]: nextQty };
      });
    },
    [hapticImpact],
  );

  const placeBarOrder = useCallback(
    async (prepMinutes: 10 | 0) => {
      const items = BAR_MENU.filter((m) => (barCart[m.id] || 0) > 0).map((m) => ({
        name: m.name,
        qty: barCart[m.id],
        price: m.price,
      }));
      if (items.length === 0) return;

      const totalPrice = items.reduce((sum, i) => sum + i.price * i.qty, 0);
      await submitBarOrderApi({ items, totalPrice, prepMinutes });

      const newOrder: BarOrder = {
        id: `ORD-${Math.floor(100 + Math.random() * 899)}`,
        items,
        totalPrice,
        prepMinutes,
        status: prepMinutes === 0 ? 'tayyor' : 'tayyorlanmoqda',
        createdAt: new Date().toISOString(),
      };
      setBarOrders((prev) => [newOrder, ...prev]);
      setBarCart({});
      hapticNotify('success');
      showToast(
        prepMinutes === 10
          ? `Buyurtma ${newOrder.id} qabul qilindi — 10 daqiqadan keyin barda tayyor bo‘ladi!`
          : `Buyurtma ${newOrder.id} tayyorlanmoqda!`,
        'success',
      );
    },
    [barCart, hapticNotify, showToast],
  );

  const toggleLockerLock = useCallback(() => {
    hapticImpact('medium');
    setLocker((prev) => {
      const nextLocked = !prev.isLocked;
      hapticNotify('success');
      showToast(
        nextLocked
          ? `Shkafcha ${prev.lockerNumber} xavfsiz qulflandi.`
          : `Shkafcha ${prev.lockerNumber} ochildi!`,
        nextLocked ? 'info' : 'success',
      );
      return {
        ...prev,
        isLocked: nextLocked,
        lastUpdatedAt: new Date().toISOString(),
      };
    });
  }, [hapticImpact, hapticNotify, showToast]);

  const changeLockerNumber = useCallback(
    (lockerNumber: string) => {
      hapticImpact('light');
      setLocker((prev) => ({
        ...prev,
        lockerNumber,
        isLocked: true,
        lastUpdatedAt: new Date().toISOString(),
      }));
      showToast(`Elektron shkafcha ${lockerNumber} biriktirildi`, 'info');
    },
    [hapticImpact, showToast],
  );

  const toggleNotificationPref = useCallback(
    (key: keyof SmartNotificationPrefs) => {
      hapticImpact('light');
      setNotificationPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    [hapticImpact],
  );

  const sendSmartNotificationPreview = useCallback(
    async (type: 'expiry_3d' | 'inactive_5d') => {
      hapticImpact('medium');
      const res = await triggerSmartNotificationApi({
        type,
        daysLeft: membership.daysLeft,
      });
      hapticNotify('success');
      showToast(
        res.message ||
          (type === 'expiry_3d'
            ? 'Bot eslatmasi: Abonementga 3 kun qoldi — 15% chegirma taklifi yuborildi!'
            : 'Bot eslatmasi: "Sizni sog‘indik! Bugun mashg‘ulotga kelasizmi?" yuborildi!'),
        'info',
      );
    },
    [hapticImpact, hapticNotify, membership.daysLeft, showToast],
  );

  const registerUser = useCallback(
    async (payload: { firstName: string; lastName: string; phone: string }) => {
      await submitRegistrationApi(payload);
      setRegisteredProfile({
        ...payload,
        registeredAt: new Date().toISOString(),
      });
      hapticNotify('success');
      showToast(
        `Xush kelibsiz, ${payload.firstName}! Ro‘yxatdan o‘tish muvaffaqiyatli yakunlandi.`,
        'success',
      );
    },
    [hapticNotify, showToast],
  );

  const incrementReferralDemo = useCallback(() => {
    setReferral((prev) => ({
      ...prev,
      invitedCount: prev.invitedCount + 1,
      bonusDaysEarned: prev.bonusDaysEarned + prev.bonusPerInviteDays,
    }));
  }, []);

  void SUBSCRIPTION_PLANS;

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        scheduleCategoryFilter,
        setScheduleCategoryFilter,
        membership,
        workouts,
        visits,
        referral,
        streak,
        exerciseLogs,
        barCart,
        barOrders,
        locker,
        waterConsumedGlasses,
        notificationPrefs,
        registeredProfile,
        ptRequests,
        trialRequests,
        selectedPlanId,
        setSelectedPlanId,
        isProcessingPayment,
        purchasePlan,
        toggleWorkoutBooking,
        toggleWorkoutReminder,
        freezeMyMembership,
        unfreezeMyMembership,
        requestPersonalTraining,
        requestTrialWorkout,
        simulateCheckIn,
        claimStreakReward,
        addWaterGlass,
        addExerciseLog,
        updateBarCartQty,
        placeBarOrder,
        toggleLockerLock,
        changeLockerNumber,
        toggleNotificationPref,
        sendSmartNotificationPreview,
        registerUser,
        incrementReferralDemo,
        toasts,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp faqat AppProvider ichida ishlatilishi kerak');
  }
  return ctx;
}
