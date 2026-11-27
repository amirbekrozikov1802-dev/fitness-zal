import express from 'express';
import cors from 'cors';

try {
  process.loadEnvFile();
} catch {
  // .env fayli mavjud bo'lmasa tizim muhit o'zgaruvchilari ishlatiladi
}
import { verifyTelegramInitData } from './telegramAuth';
import { signDynamicQrToken, verifyDynamicQrToken } from './qrToken';
import { sendSmartNotificationToUser, startTelegramBot } from './bot';
import {
  SUBSCRIPTION_PLANS,
  TRAINERS,
  createInitialMembership,
  createInitialWorkouts,
} from '../src/data/mockData';
import { activatePlanOnMembership, freezeMembership, unfreezeMembership } from '../src/utils/membership';
import type { UserMembership, WorkoutClass } from '../src/types/models';

const PORT = Number(process.env.PORT || 8787);
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const PROVIDER_TOKEN = process.env.TELEGRAM_PAYMENT_PROVIDER_TOKEN || '';
const ADMIN_CHAT_ID = process.env.TELEGRAM_ADMIN_CHAT_ID || '';
const WEBAPP_URL = process.env.WEBAPP_URL || '';
const QR_SECRET = process.env.QR_SECRET || 'pulsefit-dev-qr-secret-change-in-prod';
const MAX_AGE = Number(process.env.INIT_DATA_MAX_AGE_SECONDS || 86400);

const app = express();
app.use(cors());
app.use(express.json());

// In-memory demo store (productionda PostgreSQL / Redis ga ulanadi)
const workoutsStore: WorkoutClass[] = createInitialWorkouts();
const membershipsByUser = new Map<number, UserMembership>();

function getOrCreateMembership(userId: number): UserMembership {
  const existing = membershipsByUser.get(userId);
  if (existing) return existing;
  const created = createInitialMembership(userId);
  membershipsByUser.set(userId, created);
  return created;
}

function resolveRequestUser(req: express.Request): {
  ok: true;
  userId: number;
  firstName: string;
} | { ok: false; status: number; error: string } {
  const initData = req.header('x-telegram-init-data') || '';

  if (BOT_TOKEN && initData) {
    const verified = verifyTelegramInitData(initData, BOT_TOKEN, {
      maxAgeSeconds: MAX_AGE,
    });
    if (!verified.ok) {
      return { ok: false, status: 401, error: verified.error };
    }
    return {
      ok: true,
      userId: verified.data.user.id,
      firstName: verified.data.user.first_name,
    };
  }

  // Mahalliy brauzer preview rejimi (initData bo'lmaganda)
  if (!initData && process.env.NODE_ENV !== 'production') {
    const fallbackId = Number(req.header('x-dev-user-id') || 774129850);
    return { ok: true, userId: fallbackId, firstName: 'Mehmon' };
  }

  return { ok: false, status: 401, error: 'Telegram initData talab qilinadi' };
}

async function notifyAdminTelegram(text: string): Promise<void> {
  if (!BOT_TOKEN || !ADMIN_CHAT_ID) return;
  try {
    await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: ADMIN_CHAT_ID,
        text,
        parse_mode: 'HTML',
      }),
    });
  } catch {
    // Admin xabarnomasi xatosi asosiy jarayonni to'xtatmasligi kerak
  }
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'pulsefit-tma-api',
    telegramAuthStrict: Boolean(BOT_TOKEN),
  });
});

app.get('/api/bootstrap', (req, res) => {
  const auth = resolveRequestUser(req);
  if (!auth.ok) {
    res.status(auth.status).json({ error: auth.error });
    return;
  }

  const membership = getOrCreateMembership(auth.userId);
  res.json({
    plans: SUBSCRIPTION_PLANS,
    trainers: TRAINERS,
    workouts: workoutsStore,
    membership,
  });
});

app.post('/api/workouts/:id/toggle', (req, res) => {
  const auth = resolveRequestUser(req);
  if (!auth.ok) {
    res.status(auth.status).json({ error: auth.error });
    return;
  }

  const target = workoutsStore.find((w) => w.id === req.params.id);
  if (!target) {
    res.status(404).json({ error: 'Mashg‘ulot topilmadi' });
    return;
  }

  if (target.isUserBooked) {
    target.isUserBooked = false;
    target.bookedSpots = Math.max(0, target.bookedSpots - 1);
    res.json({ workout: target, action: 'cancelled' });
    return;
  }

  if (target.bookedSpots >= target.totalSpots) {
    res.status(409).json({ error: 'Ushbu guruhda bo‘sh joy qolmagan' });
    return;
  }

  target.isUserBooked = true;
  target.bookedSpots += 1;
  void notifyAdminTelegram(
    `🏋️ <b>Yangi band qilish</b>\nMijoz: ${auth.firstName} (ID: ${auth.userId})\nMashg‘ulot: ${target.title} (${target.day} ${target.startTime})`,
  );
  res.json({ workout: target, action: 'booked' });
});

app.post('/api/membership/freeze', (req, res) => {
  const auth = resolveRequestUser(req);
  if (!auth.ok) {
    res.status(auth.status).json({ error: auth.error });
    return;
  }

  const days = req.body?.days === 14 ? 14 : 7;
  const current = getOrCreateMembership(auth.userId);
  const result = freezeMembership(current, days);
  if (!result.ok) {
    res.status(400).json({ error: result.error });
    return;
  }
  membershipsByUser.set(auth.userId, result.membership);
  res.json({ membership: result.membership });
});

app.post('/api/membership/unfreeze', (req, res) => {
  const auth = resolveRequestUser(req);
  if (!auth.ok) {
    res.status(auth.status).json({ error: auth.error });
    return;
  }

  const current = getOrCreateMembership(auth.userId);
  const result = unfreezeMembership(current);
  if (!result.ok) {
    res.status(400).json({ error: result.error });
    return;
  }
  membershipsByUser.set(auth.userId, result.membership);
  res.json({ membership: result.membership });
});

app.post('/api/invoices', async (req, res) => {
  const auth = resolveRequestUser(req);
  if (!auth.ok) {
    res.status(auth.status).json({ error: auth.error });
    return;
  }

  const planId = String(req.body?.planId || '');
  const plan = SUBSCRIPTION_PLANS.find((p) => p.id === planId);
  if (!plan) {
    res.status(404).json({ error: 'Tanlangan tarif topilmadi' });
    return;
  }

  // Server-side narx hisoblash (UZS -> tiyin)
  const amountInTiyin = plan.price * 100;

  if (BOT_TOKEN && PROVIDER_TOKEN) {
    try {
      const tgResp = await fetch(
        `https://api.telegram.org/bot${BOT_TOKEN}/createInvoiceLink`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: `PulseFit — ${plan.title} abonementi`,
            description: plan.subtitle,
            payload: `plan:${plan.id}:user:${auth.userId}:${Date.now()}`,
            provider_token: PROVIDER_TOKEN,
            currency: 'UZS',
            prices: [{ label: `${plan.title} (${plan.durationMonths} oy)`, amount: amountInTiyin }],
          }),
        },
      );
      const tgJson = (await tgResp.json()) as { ok: boolean; result?: string; description?: string };
      if (!tgJson.ok || !tgJson.result) {
        res.status(502).json({ error: tgJson.description || 'Invoice yaratishda xatolik' });
        return;
      }
      res.json({ mode: 'telegram_invoice', invoiceUrl: tgJson.result, plan });
      return;
    } catch {
      res.status(502).json({ error: 'Telegram Payment API ga ulanib bo‘lmadi' });
      return;
    }
  }

  // Demo rejim: to'lov provayderi ulanmagan bo'lsa, darhol faollashtirishga ruxsat beriladi
  const activated = activatePlanOnMembership(plan, auth.userId);
  membershipsByUser.set(auth.userId, activated);
  void notifyAdminTelegram(
    `💳 <b>Yangi abonement arizasi</b>\nMijoz: ${auth.firstName} (ID: ${auth.userId})\nTarif: ${plan.title} — ${plan.formattedPrice}`,
  );
  res.json({ mode: 'demo_activated', membership: activated, plan });
});

app.get('/api/pass/token', (req, res) => {
  const auth = resolveRequestUser(req);
  if (!auth.ok) {
    res.status(auth.status).json({ error: auth.error });
    return;
  }

  const membership = getOrCreateMembership(auth.userId);
  const signed = signDynamicQrToken(auth.userId, membership.planId || 'none', QR_SECRET);
  res.json(signed);
});

app.post('/api/pass/verify', (req, res) => {
  const token = String(req.body?.token || '');
  const verified = verifyDynamicQrToken(token, QR_SECRET);
  if (!verified.ok) {
    res.status(400).json({ valid: false, error: verified.error });
    return;
  }
  const membership = getOrCreateMembership(verified.userId);
  if (!membership.isActive || membership.isFrozen) {
    res.status(403).json({
      valid: false,
      error: membership.isFrozen ? 'Abonement muzlatilgan' : 'Abonement faol emas',
    });
    return;
  }
  res.json({
    valid: true,
    userId: verified.userId,
    planTitle: membership.planTitle,
    daysLeft: membership.daysLeft,
  });
});

app.post('/api/leads/trial', async (req, res) => {
  const auth = resolveRequestUser(req);
  if (!auth.ok) {
    res.status(auth.status).json({ error: auth.error });
    return;
  }

  const { fullName, phone, preferredGoal } = req.body || {};
  if (!fullName || !phone) {
    res.status(400).json({ error: 'Ism va telefon raqami majburiy' });
    return;
  }

  await notifyAdminTelegram(
    `🆕 <b>Bepul sinov mashg‘uloti</b>\nIsm: ${fullName}\nTel: ${phone}\nMaqsad: ${preferredGoal || 'Umumiy'}\nTG ID: ${auth.userId}`,
  );
  res.json({ ok: true });
});

app.post('/api/leads/personal-training', async (req, res) => {
  const auth = resolveRequestUser(req);
  if (!auth.ok) {
    res.status(auth.status).json({ error: auth.error });
    return;
  }

  const { trainerName, preferredDay, preferredTime, phone, goal } = req.body || {};
  if (!trainerName || !phone) {
    res.status(400).json({ error: 'Murabbiy va telefon raqami majburiy' });
    return;
  }

  await notifyAdminTelegram(
    `🎯 <b>Shaxsiy mashg‘ulot so‘rovi</b>\nMurabbiy: ${trainerName}\nMijoz: ${auth.firstName}\nTel: ${phone}\nVaqt: ${preferredDay} ${preferredTime}\nMaqsad: ${goal}`,
  );
  res.json({ ok: true });
});

app.post('/api/bar/orders', async (req, res) => {
  const auth = resolveRequestUser(req);
  if (!auth.ok) {
    res.status(auth.status).json({ error: auth.error });
    return;
  }

  const { items, totalPrice, prepMinutes } = req.body || {};
  if (!Array.isArray(items) || items.length === 0) {
    res.status(400).json({ error: 'Buyurtma bo‘sh' });
    return;
  }

  const listText = items
    .map((i: { name: string; qty: number }) => `${i.name} ×${i.qty}`)
    .join(', ');
  await notifyAdminTelegram(
    `🥤 <b>Fitnes-Bar buyurtmasi</b>\nMijoz: ${auth.firstName}\nMahsulotlar: ${listText}\nSumma: ${totalPrice} so'm\nTayyorlash: ${prepMinutes === 10 ? '10 daqiqadan keyin' : 'Hozir'}`,
  );
  res.json({ ok: true });
});

app.post('/api/notifications/smart-preview', async (req, res) => {
  const auth = resolveRequestUser(req);
  if (!auth.ok) {
    res.status(auth.status).json({ error: auth.error });
    return;
  }

  const type = req.body?.type === 'inactive_5d' ? 'inactive_5d' : 'expiry_3d';
  const daysLeft = Number(req.body?.daysLeft || 3);
  const result = await sendSmartNotificationToUser(
    BOT_TOKEN,
    auth.userId,
    type,
    daysLeft,
  );
  res.json({ ok: true, ...result });
});

app.post('/api/auth/register', async (req, res) => {
  const auth = resolveRequestUser(req);
  if (!auth.ok) {
    res.status(auth.status).json({ error: auth.error });
    return;
  }

  const { firstName, lastName, phone } = req.body || {};
  if (!firstName || !lastName || !phone) {
    res.status(400).json({ error: 'Ism, familiya va telefon raqami majburiy' });
    return;
  }

  await notifyAdminTelegram(
    `📝 <b>Yangi ro‘yxatdan o‘tish</b>\nIsm: ${firstName} ${lastName}\nTel: ${phone}\nID: ${auth.userId}`,
  );
  res.json({ ok: true });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[PulseFit API] http://localhost:${PORT} da ishga tushdi`);
  if (BOT_TOKEN) {
    void startTelegramBot({
      botToken: BOT_TOKEN,
      webAppUrl: WEBAPP_URL,
      adminChatId: ADMIN_CHAT_ID,
    });
  }
});
