// Expo only inlines variables that are written out in full like this.
export const ML_API_URL = process.env.EXPO_PUBLIC_ML_API_URL ?? 'http://localhost:8000';
export const PROFILE_API_URL =
  process.env.EXPO_PUBLIC_PROFILE_API_URL ?? 'http://localhost:5000';
