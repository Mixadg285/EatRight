export const GENDERS = ['male', 'female'] as const;
export const ACTIVITY_LEVELS = [
  'sedentary',
  'lightly_active',
  'moderate',
  'active',
  'very_active',
] as const;
export const DIETARY_PREFERENCES = ['Normal', 'vegetarian', 'vegan'] as const;
export const WEIGHT_GOALS = ['weight_gain', 'maintain', 'weight_loss'] as const;

export const ALLERGENS = [
  'peanuts',
  'tree_nuts',
  'milk',
  'eggs',
  'fish',
  'shellfish',
  'soy',
  'gluten',
  'sesame',
] as const;

export type Gender = (typeof GENDERS)[number];
export type ActivityLevel = (typeof ACTIVITY_LEVELS)[number];
export type DietaryPreference = (typeof DIETARY_PREFERENCES)[number];
export type Allergen = (typeof ALLERGENS)[number];
export type WeightGoal = (typeof WEIGHT_GOALS)[number];

/** Field names match both APIs. */
export type UserProfile = {
  age: number;
  gender: Gender;
  height_cm: number;
  weight_kg: number;
  activity_level: ActivityLevel;
  dietary_preference: DietaryPreference;
  weight_goal: WeightGoal;
  prefer_local_food: boolean;
  allergies: Allergen[];
  /** No pork or alcohol. How meat was slaughtered is not known. */
  halal_only: boolean;
};
