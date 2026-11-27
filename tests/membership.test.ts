import { describe, expect, it } from 'vitest';
import { SUBSCRIPTION_PLANS } from '../src/data/mockData';
import {
  activatePlanOnMembership,
  computeMembershipMetrics,
  freezeMembership,
  generateDynamicQrPayload,
  unfreezeMembership,
} from '../src/utils/membership';

describe('Abonement va muzlatish matematikasi', () => {
  it('tarif faollashtirilganda muddat va muzlatish limitini to‘g‘ri o‘rnatadi', () => {
    const now = new Date('2026-11-01T10:00:00.000Z');
    const proPlan = SUBSCRIPTION_PLANS.find((p) => p.id === 'pro-3m')!;
    const membership = activatePlanOnMembership(proPlan, 101, now);

    const metrics = computeMembershipMetrics(membership, now);
    expect(metrics.status).toBe('active');
    expect(metrics.daysLeft).toBe(90);
    expect(metrics.freezeDaysRemaining).toBe(14);
  });

  it('7 kunga muzlatilganda tugash sanasi 7 kunga uzayadi va qayta ochiladi', () => {
    const now = new Date('2026-11-01T10:00:00.000Z');
    const proPlan = SUBSCRIPTION_PLANS.find((p) => p.id === 'pro-3m')!;
    const active = activatePlanOnMembership(proPlan, 101, now);

    const frozenRes = freezeMembership(active, 7, now);
    expect(frozenRes.ok).toBe(true);
    if (!frozenRes.ok) return;

    expect(frozenRes.membership.isFrozen).toBe(true);
    expect(frozenRes.membership.daysLeft).toBe(97);
    expect(frozenRes.membership.freezeDaysUsed).toBe(7);

    // Ikkinchi marta muzlatishga ruxsat berilmaydi
    const secondFreeze = freezeMembership(frozenRes.membership, 7, now);
    expect(secondFreeze.ok).toBe(false);

    // Darhol unfreeze qilinsa, foydalanilmagan kunlar qaytariladi
    const unfrozenRes = unfreezeMembership(frozenRes.membership, now);
    expect(unfrozenRes.ok).toBe(true);
    if (!unfrozenRes.ok) return;
    expect(unfrozenRes.membership.isFrozen).toBe(false);
    expect(unfrozenRes.membership.daysLeft).toBe(90);
    expect(unfrozenRes.membership.freezeDaysUsed).toBe(0);
  });

  it('muzlatish limiti yetarli bo‘lmasa xato qaytaradi', () => {
    const now = new Date('2026-11-01T10:00:00.000Z');
    const startPlan = SUBSCRIPTION_PLANS.find((p) => p.id === 'start-1m')!;
    const active = activatePlanOnMembership(startPlan, 101, now);

    const res = freezeMembership(active, 14, now);
    expect(res.ok).toBe(false);
  });

  it('dinamik QR payload har 30 soniyalik oynada yangilanadi', () => {
    const t1 = 1_700_000_000_000;
    const t2 = t1 + 30_000;
    const q1 = generateDynamicQrPayload(774129850, 'seed1', t1, 30);
    const q2 = generateDynamicQrPayload(774129850, 'seed1', t2, 30);

    expect(q1.payload).not.toBe(q2.payload);
    expect(q1.secondsRemaining).toBeGreaterThanOrEqual(1);
    expect(q1.secondsRemaining).toBeLessThanOrEqual(30);
  });
});
