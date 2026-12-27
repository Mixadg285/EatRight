import React, { createContext, useContext, useState } from 'react';

import type { DayPlan } from '@/types/mealPlan';

type MealPlanContextType = {
  /** One entry per day. Empty until a plan has been generated. */
  plans: DayPlan[];
  setPlans: (plans: DayPlan[]) => void;
};

const MealPlanContext = createContext<MealPlanContextType | undefined>(undefined);

export const MealPlanProvider = ({ children }: { children: React.ReactNode }) => {
  const [plans, setPlans] = useState<DayPlan[]>([]);

  return (
    <MealPlanContext.Provider value={{ plans, setPlans }}>{children}</MealPlanContext.Provider>
  );
};

export const useMealPlan = () => {
  const context = useContext(MealPlanContext);
  if (!context) {
    throw new Error('useMealPlan must be used within MealPlanProvider');
  }
  return context;
};
