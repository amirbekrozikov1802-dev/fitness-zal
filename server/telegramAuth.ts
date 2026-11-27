import crypto from 'node:crypto';
import type { TelegramUser } from '../src/types/models';

export interface VerifiedInitData {
  authDate: number;
  queryId?: string;
  user: TelegramUser;
  raw: Record<string, string>;
}

/**
 * Telegram WebApp.initData ni rasmiy HMAC-SHA256 algoritmi va
 * auth_date muddati (replay-attack himoyasi) bo'yicha tekshiradi.
 */
export function verifyTelegramInitData(
  initData: string,
  botToken: string,
  options: { maxAgeSeconds?: number; nowSeconds?: number } = {},
): { ok: true; data: VerifiedInitData } | { ok: false; error: string } {
  if (!initData || !initData.trim()) {
    return { ok: false, error: 'initData bo‘sh' };
  }
  if (!botToken) {
    return { ok: false, error: 'BOT_TOKEN sozlanmagan' };
  }

  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash) {
    return { ok: false, error: 'hash maydoni topilmadi' };
  }

  const entries: [string, string][] = [];
  const raw: Record<string, string> = {};
  for (const [key, value] of params.entries()) {
    raw[key] = value;
    if (key !== 'hash') {
      entries.push([key, value]);
    }
  }

  entries.sort(([a], [b]) => a.localeCompare(b));
  const dataCheckString = entries.map(([k, v]) => `${k}=${v}`).join('\n');

  const secretKey = crypto
    .createHmac('sha256', 'WebAppData')
    .update(botToken)
    .digest();

  const expectedHash = crypto
    .createHmac('sha256', secretKey)
    .update(dataCheckString)
    .digest('hex');

  const hashBuffer = Buffer.from(hash, 'hex');
  const expectedBuffer = Buffer.from(expectedHash, 'hex');
  if (
    hashBuffer.length !== expectedBuffer.length ||
    !crypto.timingSafeEqual(hashBuffer, expectedBuffer)
  ) {
    return { ok: false, error: 'initData imzosi noto‘g‘ri' };
  }

  const authDate = Number(params.get('auth_date') || 0);
  if (!Number.isFinite(authDate) || authDate <= 0) {
    return { ok: false, error: 'auth_date noto‘g‘ri' };
  }

  const maxAge = options.maxAgeSeconds ?? 86400;
  const nowSeconds = options.nowSeconds ?? Math.floor(Date.now() / 1000);
  if (nowSeconds - authDate > maxAge) {
    return { ok: false, error: 'initData muddati eskirgan' };
  }

  const userJson = params.get('user');
  if (!userJson) {
    return { ok: false, error: 'user ma’lumoti topilmadi' };
  }

  try {
    const user = JSON.parse(userJson) as TelegramUser;
    if (!user || typeof user.id !== 'number') {
      return { ok: false, error: 'user.id noto‘g‘ri' };
    }
    return {
      ok: true,
      data: {
        authDate,
        queryId: params.get('query_id') ?? undefined,
        user,
        raw,
      },
    };
  } catch {
    return { ok: false, error: 'user JSON parse xatosi' };
  }
}
