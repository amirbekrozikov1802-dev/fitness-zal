import { telegram } from '@/lib/telegram';
import type { SubscriptionPlan, UserMembership } from '@/types/models';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

async function requestJson<T>(
  path: string,
  options: RequestInit = {},
): Promise<T | null> {
  try {
    const headers = new Headers(options.headers);
    headers.set('Content-Type', 'application/json');

    const initData = telegram.getInitData();
    if (initData) {
      headers.set('x-telegram-init-data', initData);
    } else {
      headers.set('x-dev-user-id', String(telegram.getUser().id));
    }

    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });

    if (!res.ok) {
      return null;
    }
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function createInvoiceOrActivate(plan: SubscriptionPlan): Promise<{
  mode: 'telegram_invoice' | 'demo_activated' | 'local';
  invoiceUrl?: string;
  membership?: UserMembership;
}> {
  const result = await requestJson<{
    mode: 'telegram_invoice' | 'demo_activated';
    invoiceUrl?: string;
    membership?: UserMembership;
  }>('/invoices', {
    method: 'POST',
    body: JSON.stringify({ planId: plan.id }),
  });

  if (!result) {
    return { mode: 'local' };
  }
  return result;
}

export async function submitTrialLead(payload: {
  fullName: string;
  phone: string;
  preferredGoal: string;
}): Promise<boolean> {
  const result = await requestJson<{ ok: boolean }>('/leads/trial', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return result?.ok ?? true;
}

export async function submitPersonalTrainingLead(payload: {
  trainerName: string;
  preferredDay: string;
  preferredTime: string;
  phone: string;
  goal: string;
}): Promise<boolean> {
  const result = await requestJson<{ ok: boolean }>('/leads/personal-training', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return result?.ok ?? true;
}

export async function submitBarOrderApi(payload: {
  items: { name: string; qty: number; price: number }[];
  totalPrice: number;
  prepMinutes: 10 | 0;
}): Promise<boolean> {
  const result = await requestJson<{ ok: boolean }>('/bar/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return result?.ok ?? true;
}

export async function triggerSmartNotificationApi(payload: {
  type: 'expiry_3d' | 'inactive_5d';
  daysLeft?: number;
}): Promise<{ ok: boolean; message?: string }> {
  const result = await requestJson<{ ok: boolean; message?: string }>(
    '/notifications/smart-preview',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
  return result ?? { ok: true };
}

export async function submitRegistrationApi(payload: {
  firstName: string;
  lastName: string;
  phone: string;
}): Promise<boolean> {
  const result = await requestJson<{ ok: boolean }>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return result?.ok ?? true;
}
