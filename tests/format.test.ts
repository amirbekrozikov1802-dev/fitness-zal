import { describe, expect, it } from 'vitest';
import {
  extractUzPhoneDigits,
  formatUzPhoneDisplay,
  isValidUzPhone,
} from '../src/utils/format';

describe('O‘zbekiston telefon raqami formatlash va tekshirish', () => {
  it('90 1234567 ko‘rinishidagi raqamni to‘g‘ri ajratadi va formatlaydi', () => {
    expect(extractUzPhoneDigits('90 1234567')).toBe('901234567');
    expect(formatUzPhoneDisplay('901234567')).toBe('90 123 45 67');
    expect(isValidUzPhone('90 1234567')).toBe(true);
  });

  it('+998 bilan kiritilganda ham 9 ta asosiy raqamni oladi', () => {
    expect(extractUzPhoneDigits('+998 90 123 45 67')).toBe('901234567');
    expect(isValidUzPhone('+998 90 123 45 67')).toBe(true);
    expect(isValidUzPhone('90 123')).toBe(false);
  });
});
