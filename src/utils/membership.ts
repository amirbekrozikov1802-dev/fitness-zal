import type {
  MembershipStatus,
  SubscriptionPlan,
  UserMembership,
} from '@/types/models';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export interface MembershipMetrics {
  status: MembershipStatus;
  daysLeft: number;
  totalDays: number;
  progressPercent: number;
  freezeDaysRemaining: number;
}

export function computeMembershipMetrics(
  membership: UserMembership,
  now: Date = new Date(),
): MembershipMetrics {
  const freezeDaysRemaining = Math.max(
    0,
    membership.freezeDaysAllowed - membership.freezeDaysUsed,
  );

  if (membership.status === 'none' || !membership.planId) {
    return {
      status: 'none',
      daysLeft: 0,
      totalDays: 0,
      progressPercent: 0,
      freezeDaysRemaining: 0,
    };
  }

  const expiresMs = new Date(membership.expiresAt).getTime();
  const startedMs = new Date(membership.startedAt).getTime();
  const nowMs = now.getTime();

  const totalDays = Math.max(
    1,
    membership.totalDays || Math.ceil((expiresMs - startedMs) / MS_PER_DAY),
  );
  const rawDaysLeft = Math.ceil((expiresMs - nowMs) / MS_PER_DAY);
  const daysLeft = Math.max(0, rawDaysLeft);

  if (daysLeft <= 0) {
    return {
      status: 'expired',
      daysLeft: 0,
      totalDays,
      progressPercent: 0,
      freezeDaysRemaining,
    };
  }

  if (membership.isFrozen) {
    const frozenUntilMs = membership.frozenUntil
      ? new Date(membership.frozenUntil).getTime()
      : 0;
    if (frozenUntilMs > nowMs) {
      return {
        status: 'frozen',
        daysLeft,
        totalDays,
        progressPercent: Math.min(100, Math.round((daysLeft / totalDays) * 100)),
        freezeDaysRemaining,
      };
    }
  }

  return {
    status: 'active',
    daysLeft,
    totalDays,
    progressPercent: Math.min(100, Math.round((daysLeft / totalDays) * 100)),
    freezeDaysRemaining,
  };
}

export function freezeMembership(
  membership: UserMembership,
  days: 7 | 14,
  now: Date = new Date(),
): { ok: true; membership: UserMembership } | { ok: false; error: string } {
  const metrics = computeMembershipMetrics(membership, now);

  if (metrics.status === 'none' || metrics.status === 'expired') {
    return {
      ok: false,
      error: 'Faol abonement topilmadi. Avval tarifni faollashtiring.',
    };
  }

  if (metrics.status === 'frozen') {
    return {
      ok: false,
      error: 'Abonementingiz allaqachon muzlatilgan.',
    };
  }

  if (metrics.freezeDaysRemaining < days) {
    return {
      ok: false,
      error: `Sizda faqat ${metrics.freezeDaysRemaining} kun muzlatish limiti qolgan.`,
    };
  }

  const currentExpires = new Date(membership.expiresAt);
  const newExpires = new Date(currentExpires.getTime() + days * MS_PER_DAY);
  const frozenUntil = new Date(now.getTime() + days * MS_PER_DAY);

  const next: UserMembership = {
    ...membership,
    status: 'frozen',
    isActive: true,
    isFrozen: true,
    frozenAt: now.toISOString(),
    frozenUntil: frozenUntil.toISOString(),
    expiresAt: newExpires.toISOString(),
    daysLeft: metrics.daysLeft + days,
    freezeDaysUsed: membership.freezeDaysUsed + days,
    freezeHistory: [
      {
        id: `frz_${now.getTime()}`,
        startedAt: now.toISOString(),
        endsAt: frozenUntil.toISOString(),
        days,
      },
      ...membership.freezeHistory,
    ],
  };

  return { ok: true, membership: next };
}

export function unfreezeMembership(
  membership: UserMembership,
  now: Date = new Date(),
): { ok: true; membership: UserMembership } | { ok: false; error: string } {
  if (!membership.isFrozen || !membership.frozenAt || !membership.frozenUntil) {
    return { ok: false, error: 'Abonement muzlatilmagan.' };
  }

  const frozenUntilMs = new Date(membership.frozenUntil).getTime();
  const remainingFreezeDays = Math.max(
    0,
    Math.floor((frozenUntilMs - now.getTime()) / MS_PER_DAY),
  );

  const expiresMs = new Date(membership.expiresAt).getTime();
  const adjustedExpires = new Date(expiresMs - remainingFreezeDays * MS_PER_DAY);
  const adjustedDaysLeft = Math.max(
    1,
    Math.ceil((adjustedExpires.getTime() - now.getTime()) / MS_PER_DAY),
  );

  const next: UserMembership = {
    ...membership,
    status: 'active',
    isActive: true,
    isFrozen: false,
    frozenAt: null,
    frozenUntil: null,
    expiresAt: adjustedExpires.toISOString(),
    daysLeft: adjustedDaysLeft,
    freezeDaysUsed: Math.max(0, membership.freezeDaysUsed - remainingFreezeDays),
  };

  return { ok: true, membership: next };
}

export function activatePlanOnMembership(
  plan: SubscriptionPlan,
  userId: number,
  now: Date = new Date(),
): UserMembership {
  const expiresAt = new Date(now.getTime() + plan.durationDays * MS_PER_DAY);
  return {
    status: 'active',
    isActive: true,
    planId: plan.id,
    planTitle: plan.title,
    startedAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
    daysLeft: plan.durationDays,
    totalDays: plan.durationDays,
    isFrozen: false,
    frozenAt: null,
    frozenUntil: null,
    freezeDaysAllowed: plan.freezeDaysAllowed,
    freezeDaysUsed: 0,
    freezeHistory: [],
    qrSeed: `pf_${userId}_${now.getTime().toString(36)}`,
  };
}

/**
 * Har 30 soniyada yangilanuvchi deterministik QR payload yaratadi.
 * Production muhitida backenddan olingan HMAC token bilan birga ishlaydi.
 */
export function generateDynamicQrPayload(
  userId: number,
  qrSeed: string,
  nowMs: number = Date.now(),
  windowSeconds: number = 30,
): { payload: string; secondsRemaining: number; windowIndex: number } {
  const windowMs = windowSeconds * 1000;
  const windowIndex = Math.floor(nowMs / windowMs);
  const elapsedInWindow = Math.floor((nowMs % windowMs) / 1000);
  const secondsRemaining = Math.max(1, windowSeconds - elapsedInWindow);

  const raw = `${userId}:${qrSeed}:${windowIndex}`;
  let hash = 2166136261;
  for (let i = 0; i < raw.length; i += 1) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const code = (hash >>> 0).toString(36).toUpperCase().padStart(7, '0');

  return {
    payload: `PULSEFIT:V2:${userId}:${windowIndex}:${code}`,
    secondsRemaining,
    windowIndex,
  };
}
