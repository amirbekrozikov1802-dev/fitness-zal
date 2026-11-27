import crypto from 'node:crypto';

const DEFAULT_WINDOW_SECONDS = 30;

export function signDynamicQrToken(
  userId: number,
  membershipId: string,
  secret: string,
  nowMs: number = Date.now(),
  windowSeconds: number = DEFAULT_WINDOW_SECONDS,
): { token: string; windowIndex: number; secondsRemaining: number } {
  const windowMs = windowSeconds * 1000;
  const windowIndex = Math.floor(nowMs / windowMs);
  const elapsed = Math.floor((nowMs % windowMs) / 1000);
  const secondsRemaining = Math.max(1, windowSeconds - elapsed);

  const payload = `${userId}:${membershipId}:${windowIndex}`;
  const sig = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex')
    .slice(0, 16)
    .toUpperCase();

  return {
    token: `PF2:${userId}:${membershipId}:${windowIndex}:${sig}`,
    windowIndex,
    secondsRemaining,
  };
}

/**
 * Resepshn skaneridan kelgan QR tokenni joriy va ±1 vaqt oynasi ichida tekshiradi.
 */
export function verifyDynamicQrToken(
  token: string,
  secret: string,
  nowMs: number = Date.now(),
  windowSeconds: number = DEFAULT_WINDOW_SECONDS,
): { ok: true; userId: number; membershipId: string } | { ok: false; error: string } {
  const parts = token.trim().split(':');
  if (parts.length !== 5 || parts[0] !== 'PF2') {
    return { ok: false, error: 'QR formati noto‘g‘ri' };
  }

  const [, userIdStr, membershipId, windowStr, providedSig] = parts;
  const userId = Number(userIdStr);
  const tokenWindow = Number(windowStr);

  if (!Number.isInteger(userId) || !Number.isInteger(tokenWindow) || !membershipId) {
    return { ok: false, error: 'QR tarkibi buzilgan' };
  }

  const currentWindow = Math.floor(nowMs / (windowSeconds * 1000));
  if (Math.abs(currentWindow - tokenWindow) > 1) {
    return { ok: false, error: 'QR kod muddati tugagan. Iltimos yangilang.' };
  }

  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(`${userId}:${membershipId}:${tokenWindow}`)
    .digest('hex')
    .slice(0, 16)
    .toUpperCase();

  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, error: 'QR imzosi haqiqiy emas' };
  }

  return { ok: true, userId, membershipId };
}
