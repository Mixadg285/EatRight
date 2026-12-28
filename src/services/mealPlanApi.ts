import type { DayPlan } from '@/types/mealPlan';
import type { UserProfile } from '@/types/profile';

import { authHeader } from './auth';
import { ML_API_URL } from './config';
import { requestJson } from './http';

const fetchDayPlan = async (profile: UserProfile) =>
  requestJson<DayPlan>(`${ML_API_URL}/predict_and_recommend`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(await authHeader()) },
    body: JSON.stringify(profile),
  });

/** Each day is requested separately, because the API picks foods at random. */
export const fetchMealPlans = (profile: UserProfile, days: number): Promise<DayPlan[]> =>
  Promise.all(Array.from({ length: days }, () => fetchDayPlan(profile)));
