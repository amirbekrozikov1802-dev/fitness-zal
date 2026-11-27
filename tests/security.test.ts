import crypto from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { verifyTelegramInitData } from '../server/telegramAuth';
import { signDynamicQrToken, verifyDynamicQrToken } from '../server/qrToken';

function buildSignedInitData(
  botToken: string,
  authDate: number,
  userObj: Record<string, unknown>,
): string {
  const params = new URLSearchParams({
    auth_date: String(authDate),
    query_id: 'AAHdF6IQAAAAAN0XohDhrOrc',
    user: JSON.stringify(userObj),
  });
  const entries = Array.from(params.entries()).sort(([a], [b]) =>
    a.localeCompare(b),
  );
  const dataCheckString = entries.map(([k, v]) => `${k}=${v}`).join('\n');
  const secretKey = crypto
    .createHmac('sha256', 'WebAppData')
    .update(botToken)
    .digest();
  const hash = crypto
    .createHmac('sha256', secretKey)
    .update(dataCheckString)
    .digest('hex');

  params.set('hash', hash);
  return params.toString();
}

describe('Telegram initData va Dinamik QR xavfsizligi', () => {
  const botToken = '999999:AAExampleSecretTokenForTests';

  it('haqiqiy Telegram initData ni muvaffaqiyatli tasdiqlaydi', () => {
    const nowSec = 1_750_000_000;
    const initData = buildSignedInitData(botToken, nowSec - 60, {
      id: 774129850,
      first_name: 'Sardor',
      username: 'sardor_fit',
    });

    const res = verifyTelegramInitData(initData, botToken, {
      nowSeconds: nowSec,
      maxAgeSeconds: 86400,
    });

    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data.user.id).toBe(774129850);
      expect(res.data.user.first_name).toBe('Sardor');
    }
  });

  it('soxtalashtirilgan yoki muddati o‘tgan initData ni rad etadi', () => {
    const nowSec = 1_750_000_000;
    const tampered = buildSignedInitData(botToken, nowSec - 60, {
      id: 774129850,
      first_name: 'Sardor',
    }).replace('Sardor', 'Hacker');

    const badSig = verifyTelegramInitData(tampered, botToken, {
      nowSeconds: nowSec,
    });
    expect(badSig.ok).toBe(false);

    const expiredData = buildSignedInitData(botToken, nowSec - 90000, {
      id: 774129850,
      first_name: 'Sardor',
    });
    const expiredRes = verifyTelegramInitData(expiredData, botToken, {
      nowSeconds: nowSec,
      maxAgeSeconds: 86400,
    });
    expect(expiredRes.ok).toBe(false);
  });

  it('server QR tokeni imzolanadi, tekshiriladi va eskirsa rad etiladi', () => {
    const secret = 'super-secret-qr-key';
    const issuedAt = 1_750_000_000_000;
    const signed = signDynamicQrToken(774129850, 'pro-3m', secret, issuedAt);

    const validNow = verifyDynamicQrToken(signed.token, secret, issuedAt + 10_000);
    expect(validNow.ok).toBe(true);

    const expiredLater = verifyDynamicQrToken(
      signed.token,
      secret,
      issuedAt + 120_000,
    );
    expect(expiredLater.ok).toBe(false);

    const wrongSecret = verifyDynamicQrToken(
      signed.token,
      'wrong-secret',
      issuedAt + 5_000,
    );
    expect(wrongSecret.ok).toBe(false);
  });
});
