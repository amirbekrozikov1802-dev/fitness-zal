import { describe, expect, it } from 'vitest';
import { calculateNutritionPlan } from '../src/utils/nutrition';

describe('KBJU va Suv kalkulyatori', () => {
  it('vazn tashlash maqsadida kaloriya defitsiti va yuqori oqsil beradi', () => {
    const lose = calculateNutritionPlan({
      weightKg: 80,
      heightCm: 178,
      goal: 'lose',
      activity: 'moderate',
    });
    const maintain = calculateNutritionPlan({
      weightKg: 80,
      heightCm: 178,
      goal: 'maintain',
      activity: 'moderate',
    });

    expect(lose.calories).toBeLessThan(maintain.calories);
    expect(lose.proteinGrams).toBe(152);
    expect(lose.waterLiters).toBeGreaterThanOrEqual(2.5);
    expect(lose.waterGlasses).toBeGreaterThanOrEqual(10);
  });

  it('mushak yig‘ishda kaloriya profisiti va 2.1g/kg oqsil hisoblaydi', () => {
    const gain = calculateNutritionPlan({
      weightKg: 70,
      heightCm: 175,
      goal: 'gain',
      activity: 'high',
    });

    expect(gain.proteinGrams).toBe(147);
    expect(gain.carbsGrams).toBeGreaterThan(250);
    expect(gain.calories).toBeGreaterThan(2800);
  });
});
