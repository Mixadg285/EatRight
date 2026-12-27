import { useCallback, useEffect, useRef, useState } from 'react';

import { useMealPlan } from '@/contexts/MealPlanContext';
import { useProfile } from '@/contexts/ProfileContext';
import { fetchMealPlans } from '@/services/mealPlanApi';
import type { UserProfile } from '@/types/profile';

const PLAN_DAYS = 3;

/** How the last request ended, and which profile and attempt it was for. */
type Outcome = { profile: UserProfile; attempt: number; hasFailed: boolean };

/** Generates a plan whenever the profile changes, and again on request. */
export const useMealPlanGenerator = () => {
  const { profile } = useProfile();
  const { plans, setPlans } = useMealPlan();
  const [attempt, setAttempt] = useState(0);
  const plannedProfile = useRef<UserProfile | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);

  useEffect(() => {
    if (!profile) return;
    let isCurrent = true;

    fetchMealPlans(profile, PLAN_DAYS)
      .then((nextPlans) => {
        if (!isCurrent) return;
        plannedProfile.current = profile;
        setPlans(nextPlans);
        setOutcome({ profile, attempt, hasFailed: false });
      })
      .catch((error) => {
        if (!isCurrent) return;
        console.error('Could not generate a meal plan:', error);
        // Never keep showing a plan made for other allergies or another diet.
        if (plannedProfile.current !== profile) setPlans([]);
        setOutcome({ profile, attempt, hasFailed: true });
      });

    return () => {
      isCurrent = false;
    };
  }, [profile, attempt, setPlans]);

  const generate = useCallback(() => setAttempt((current) => current + 1), []);

  const isSettled = outcome?.profile === profile && outcome?.attempt === attempt;
  const isGenerating = profile !== null && !isSettled;
  const hasFailed = isSettled && outcome.hasFailed;

  return { plans, generate, isGenerating, hasFailed };
};
