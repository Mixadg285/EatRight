export type MealItem = {
  Food_name: string;
  Calories: number;
  Protein: number;
  Carbohydrates: number;
  Fats: number;
  Meal_type: string;
  Food_type: 'Local' | 'Global';
};

/** Foods for one day, keyed by meal ("Breakfast", "Lunch", ...). */
export type MealPlan = Record<string, MealItem[]>;

export type DayPlan = {
  predicted_calories: number;
  meal_plan: MealPlan;
};
