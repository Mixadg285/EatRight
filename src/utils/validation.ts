const isBetween = (value: number, min: number, max: number) =>
  Number.isFinite(value) && value >= min && value <= max;

/** Returns a message for the first problem, or an empty string if all is well. */
export const validateBodyMetrics = (age: string, heightCm: string, weightKg: string): string => {
  if (!age || !heightCm || !weightKg) {
    return 'Please fill in your Age, Height, and Weight before moving forward.';
  }
  if (!Number.isInteger(Number(age)) || !isBetween(Number(age), 16, 100)) {
    return 'Age must be a realistic number between 16 and 100 years.';
  }
  if (!isBetween(Number(heightCm), 100, 250)) {
    return 'Height must be between 100 cm and 250 cm.';
  }
  if (!isBetween(Number(weightKg), 20, 300)) {
    return 'Weight must be between 20 kg and 300 kg.';
  }
  return '';
};
