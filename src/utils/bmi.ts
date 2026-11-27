import type { BmiResult } from '@/types/models';

export const BMI_LIMITS = {
  minHeightCm: 130,
  maxHeightCm: 220,
  minWeightKg: 35,
  maxWeightKg: 180,
} as const;

export function clampBmiInputs(heightCm: number, weightKg: number) {
  const safeHeight = Math.min(
    BMI_LIMITS.maxHeightCm,
    Math.max(BMI_LIMITS.minHeightCm, Math.round(heightCm)),
  );
  const safeWeight = Math.min(
    BMI_LIMITS.maxWeightKg,
    Math.max(BMI_LIMITS.minWeightKg, Math.round(weightKg)),
  );
  return { heightCm: safeHeight, weightKg: safeWeight };
}

/**
 * Tana vazni indeksi (BMI) va mos mashg'ulot dasturini hisoblaydi.
 */
export function calculateBmi(heightCm: number, weightKg: number): BmiResult {
  const { heightCm: h, weightKg: w } = clampBmiInputs(heightCm, weightKg);
  const heightMeters = h / 100;
  const rawBmi = w / (heightMeters * heightMeters);
  const bmi = Math.round(rawBmi * 10) / 10;

  const idealWeightMinKg = Math.round(18.5 * heightMeters * heightMeters);
  const idealWeightMaxKg = Math.round(24.9 * heightMeters * heightMeters);

  if (bmi < 18.5) {
    return {
      bmi,
      category: 'Vazn yetishmovchiligi',
      badgeTone: 'sky',
      idealWeightMinKg,
      idealWeightMaxKg,
      recommendedCategory: 'CrossFit',
      recommendationTitle: 'Kuch va mushak massasi dasturi',
      recommendationText:
        'Asosiy kuch mashqlari va oqsilga boy ovqatlanish bilan sog‘lom mushak massasini oshirish tavsiya etiladi.',
    };
  }

  if (bmi < 25) {
    return {
      bmi,
      category: 'Normal vazn',
      badgeTone: 'lime',
      idealWeightMinKg,
      idealWeightMaxKg,
      recommendedCategory: 'CrossFit',
      recommendationTitle: 'Tonus, chidamlilik va atletik forma',
      recommendationText:
        'Vazningiz ideal oraliqda! Funksional CrossFit va Boks mashg‘ulotlari bilan chidamlilikni oshiring.',
    };
  }

  if (bmi < 30) {
    return {
      bmi,
      category: 'Ortiqcha vazn',
      badgeTone: 'amber',
      idealWeightMinKg,
      idealWeightMaxKg,
      recommendedCategory: 'Cycling',
      recommendationTitle: 'Kardio va yog‘ yoqish (HIIT + Cycling)',
      recommendationText:
        'Bo‘g‘imlarga ortiqcha yuk tushirmasdan kaloriya sarfini oshirish uchun Cycling va Boks mashg‘ulotlari juda mos.',
    };
  }

  return {
    bmi,
    category: 'Semizlik',
    badgeTone: 'rose',
    idealWeightMinKg,
    idealWeightMaxKg,
    recommendedCategory: 'Yoga',
    recommendationTitle: 'Xavfsiz start: Yoga, Pilates va yurish',
    recommendationText:
      'Bo‘g‘imlar va yurak-qon tomir tizimini avaylagan holda Pilates va yengil Yoga bilan boshlash tavsiya etiladi.',
  };
}
