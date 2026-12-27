import { getClerkInstance } from '@clerk/expo';

import type { UserProfile } from '@/types/profile';

import { PROFILE_API_URL } from './config';
import { requestJson } from './http';

type ProfileResponse = { profile: UserProfile | null };

const PROFILE_URL = `${PROFILE_API_URL}/api/user-profile/me`;

const authHeader = async () => {
  const token = await getClerkInstance().session?.getToken();
  if (!token) throw new Error('Please sign in again.');
  return { Authorization: `Bearer ${token}` };
};

/** Drops database-only fields, so they are never sent on to the ML API. */
const toUserProfile = (row: UserProfile): UserProfile => ({
  age: Number(row.age),
  gender: row.gender,
  height_cm: Number(row.height_cm),
  weight_kg: Number(row.weight_kg),
  activity_level: row.activity_level,
  dietary_preference: row.dietary_preference,
  weight_goal: row.weight_goal,
  prefer_local_food: Boolean(row.prefer_local_food),
  allergies: row.allergies ?? [],
  halal_only: Boolean(row.halal_only),
});

/** Returns null for a user who has not completed onboarding. */
export const fetchProfile = async (): Promise<UserProfile | null> => {
  const { profile } = await requestJson<ProfileResponse>(PROFILE_URL, {
    headers: await authHeader(),
  });
  return profile && toUserProfile(profile);
};

export const saveProfile = async (profile: UserProfile): Promise<void> => {
  await requestJson<ProfileResponse>(PROFILE_URL, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...(await authHeader()) },
    body: JSON.stringify(profile),
  });
};
