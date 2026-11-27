import type { FitnessGoal, NutritionPlan } from '@/types/models';

export type ActivityLevel = 'light' | 'moderate' | 'high';

const ACTIVITY_MULTIPLIER: Record<ActivityLevel, number> = {
  light: 1.35,
  moderate: 1.55,
  high: 1.75,
};

/**
 * Foydalanuvchining vazni, bo'yi, yoshi, maqsadi va faollik darajasiga qarab
 * kunlik kaloriya, KBJU (oqsil, yog', uglevod) va suv me'yorini hisoblaydi.
 */
export function calculateNutritionPlan(params: {
  weightKg: number;
  heightCm: number;
  age?: number;
  goal: FitnessGoal;
  activity?: ActivityLevel;
}): NutritionPlan {
  const safeWeight = Math.min(180, Math.max(35, params.weightKg));
  const safeHeight = Math.min(220, Math.max(130, params.heightCm));
  const safeAge = Math.min(80, Math.max(16, params.age ?? 26));
  const activity = params.activity ?? 'moderate';

  // Mifflin-St Jeor asosiy almashinuv (universal o'rtacha koeffitsiyent)
  const bmr = 10 * safeWeight + 6.25 * safeHeight - 5 * safeAge + 5;
  const tdee = bmr * ACTIVITY_MULTIPLIER[activity];

  const calorieDelta =
    params.goal === 'lose' ? -450 : params.goal === 'gain' ? 350 : 0;
  const calories = Math.max(1350, Math.round((tdee + calorieDelta) / 10) * 10);

  const proteinPerKg =
    params.goal === 'gain' ? 2.1 : params.goal === 'lose' ? 1.9 : 1.7;
  const fatPerKg = params.goal === 'lose' ? 0.8 : 0.95;

  const proteinGrams = Math.round(safeWeight * proteinPerKg);
  const fatGrams = Math.round(safeWeight * fatPerKg);
  const remainingCalories = Math.max(
    200,
    calories - proteinGrams * 4 - fatGrams * 9,
  );
  const carbsGrams = Math.round(remainingCalories / 4);

  const waterBonus = params.goal === 'lose' ? 0.35 : 0.25;
  const waterLiters =
    Math.round((safeWeight * 0.033 + waterBonus) * 10) / 10;
  const waterGlasses = Math.max(6, Math.round((waterLiters * 1000) / 250));

  return {
    calories,
    proteinGrams,
    fatGrams,
    carbsGrams,
    waterLiters,
    waterGlasses,
  };
}
