import { ActivityIndicator, Platform, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GoalCard } from '@/components/profile/GoalCard';
import { HealthStats } from '@/components/profile/HealthStats';
import { MacroChart } from '@/components/profile/MacroChart';
import { PreferencesCard } from '@/components/profile/PreferencesCard';
import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { COLORS } from '@/constants/theme';
import { useMealPlan } from '@/contexts/MealPlanContext';
import { useProfile } from '@/contexts/ProfileContext';
import { formatSentence } from '@/utils/format';
import { sumMacros } from '@/utils/nutrition';

export default function ProfileScreen() {
  const { profile, status, reload } = useProfile();
  const { plans } = useMealPlan();
  const today = plans[0];

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ProfileHeader />

        {status === 'loading' && (
          <ActivityIndicator size="large" color={COLORS.emeraldDeep} style={styles.loading} />
        )}
        {status === 'error' && (
          <ErrorMessage message="We could not load your profile." onRetry={reload} />
        )}
        {status === 'ready' && (
          <>
            <GoalCard goal={profile ? formatSentence(profile.weight_goal) : 'Not set yet'} />
            <HealthStats profile={profile} dailyCalories={today?.predicted_calories} />
            <MacroChart totals={sumMacros(today?.meal_plan ?? {})} />
            <PreferencesCard profile={profile} />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 18 : 12,
    paddingBottom: 32,
  },
  loading: {
    marginTop: 40,
  },
});
