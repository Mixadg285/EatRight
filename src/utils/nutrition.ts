import type { MealPlan } from '@/types/mealPlan';

export const calculateBMI = (weightKg: number, heightCm: number): number => {
  const heightM = heightCm / 100;
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
};

export const getBMIStatus = (bmi: number): string => {
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal range';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
};

export type MacroTotals = { protein: number; carbs: number; fats: number };

export const sumMacros = (mealPlan: MealPlan): MacroTotals =>
  Object.values(mealPlan)
    .flat()
    .reduce(
      (totals, item) => ({
        protein: totals.protein + item.Protein,
        carbs: totals.carbs + item.Carbohydrates,
        fats: totals.fats + item.Fats,
      }),
      { protein: 0, carbs: 0, fats: 0 },
    );
