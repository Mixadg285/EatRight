import { FontAwesome } from '@expo/vector-icons';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CalorieCard } from '@/components/planner/CalorieCard';
import { DayCarousel } from '@/components/planner/DayCarousel';
import { FoodSafetyNote } from '@/components/ui/FoodSafetyNote';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { COLORS, FONTS } from '@/constants/theme';
import { useProfile } from '@/contexts/ProfileContext';
import { useMealPlanGenerator } from '@/hooks/useMealPlanGenerator';

const SCREEN_PADDING = 24;

export default function PlannerScreen() {
  const { profile, status, reload } = useProfile();
  const { plans, generate, isGenerating, hasFailed } = useMealPlanGenerator();

  const renderContent = () => {
    if (status === 'error') {
      return <ErrorMessage message="We could not load your profile." onRetry={reload} />;
    }

    if (status === 'loading' || isGenerating) {
      return (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={COLORS.emerald} />
          <Text style={styles.loadingText}>Synthesizing personalized targets...</Text>
        </View>
      );
    }

    return (
      <>
        <CalorieCard calories={plans[0]?.predicted_calories} />
        {hasFailed && (
          <ErrorMessage message="Unable to reach the meal planning server." onRetry={generate} />
        )}
        {plans.length > 0 && profile && (
          <FoodSafetyNote allergies={profile.allergies} halalOnly={profile.halal_only} />
        )}
        {plans.length > 0 && <DayCarousel plans={plans} screenPadding={SCREEN_PADDING} />}
        {plans.length === 0 && !hasFailed && (
          <View style={styles.emptyCard}>
            <FontAwesome name="folder-open-o" size={28} color={COLORS.textMuted} />
            <Text style={styles.emptyText}>
              {profile
                ? 'No recommendations generated yet.'
                : 'Fill in your details on the Home tab to get a meal plan.'}
            </Text>
          </View>
        )}
      </>
    );
  };

  const isDisabled = isGenerating || !profile;

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInDown.duration(600)} style={styles.header}>
          <Text style={styles.title}>Daily Diet Scope</Text>
          <Text style={styles.subtitle}>Meals matched to your calorie target</Text>
        </Animated.View>

        {renderContent()}

        <View style={styles.footer}>
          <Pressable
            disabled={isDisabled}
            onPress={generate}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
              isDisabled && styles.buttonDisabled,
            ]}
          >
            <FontAwesome name="refresh" size={16} color={COLORS.white} style={styles.buttonIcon} />
            <Text style={styles.buttonText}>Generate 3-Day Meal Plan</Text>
          </Pressable>
        </View>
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
    padding: SCREEN_PADDING,
    paddingTop: Platform.OS === 'ios' ? 10 : 44,
    paddingBottom: 110, // Room for the button below the last card
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontFamily: FONTS.black,
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.textMain,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  loading: {
    paddingVertical: 60,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: COLORS.textMuted,
  },
  emptyCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  emptyText: {
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  footer: {
    position: 'absolute',
    bottom: 25,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(244, 247, 246, 0.9)',
    paddingHorizontal: SCREEN_PADDING,
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
    paddingTop: 12,
  },
  button: {
    backgroundColor: COLORS.emerald,
    borderRadius: 18,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.emerald,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 4,
  },
  buttonPressed: {
    transform: [{ scale: 0.98 }],
    backgroundColor: COLORS.emeraldDeep,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonIcon: {
    marginRight: 8,
  },
  buttonText: {
    fontFamily: FONTS.bold,
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 16,
    letterSpacing: 0.3,
  },
});
