import { describe, expect, it } from 'vitest';
import { calculateBmi, clampBmiInputs } from '../src/utils/bmi';

describe('BMI kalkulyatori', () => {
  it('normal vazn oralig‘ini va tavsiyasini to‘g‘ri hisoblaydi', () => {
    const res = calculateBmi(180, 75);
    expect(res.bmi).toBe(23.1);
    expect(res.category).toBe('Normal vazn');
    expect(res.idealWeightMinKg).toBe(60);
    expect(res.idealWeightMaxKg).toBe(81);
    expect(res.recommendedCategory).toBe('CrossFit');
  });

  it('vazn yetishmovchiligi va ortiqcha vazn toifalarini ajratadi', () => {
    const thin = calculateBmi(180, 55);
    expect(thin.category).toBe('Vazn yetishmovchiligi');

    const over = calculateBmi(175, 86);
    expect(over.category).toBe('Ortiqcha vazn');
    expect(over.recommendedCategory).toBe('Cycling');

    const obese = calculateBmi(170, 95);
    expect(obese.category).toBe('Semizlik');
    expect(obese.recommendedCategory).toBe('Yoga');
  });

  it('chegaradan tashqari qiymatlarni xavfsiz diapazonga cheklaydi', () => {
    expect(clampBmiInputs(90, 250)).toEqual({ heightCm: 130, weightKg: 180 });
    expect(clampBmiInputs(250, 10)).toEqual({ heightCm: 220, weightKg: 35 });
  });
});
