import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';

import { MultiPillGroup, PillGroup } from '@/components/ui/PillGroup';
import { FoodSafetyNote } from '@/components/ui/FoodSafetyNote';
import { COLORS, FONTS } from '@/constants/theme';
import { useProfile } from '@/contexts/ProfileContext';
import {
  ACTIVITY_LEVELS,
  ALLERGENS,
  DIETARY_PREFERENCES,
  GENDERS,
  WEIGHT_GOALS,
  type UserProfile,
} from '@/types/profile';
import { formatLabel } from '@/utils/format';
import { validateBodyMetrics } from '@/utils/validation';

import { FormStep } from './FormStep';
import { HomeHeader } from './HomeHeader';

const TOTAL_STEPS = 4;

/** Text inputs hold strings, so these three are parsed on submit. */
type Metrics = { age: string; heightCm: string; weightKg: string };
type Choices = Omit<UserProfile, 'age' | 'height_cm' | 'weight_kg'>;

const METRIC_FIELDS: { key: keyof Metrics; label: string; placeholder: string }[] = [
  { key: 'age', label: 'Age', placeholder: 'ex: 22' },
  { key: 'heightCm', label: 'Height (cm)', placeholder: 'ex: 180' },
  { key: 'weightKg', label: 'Weight (kg)', placeholder: 'ex: 70' },
];

const getInitialMetrics = (profile: UserProfile | null): Metrics => ({
  age: profile ? String(profile.age) : '',
  heightCm: profile ? String(profile.height_cm) : '',
  weightKg: profile ? String(profile.weight_kg) : '',
});

const getInitialChoices = (profile: UserProfile | null): Choices => ({
  gender: profile?.gender ?? 'male',
  activity_level: profile?.activity_level ?? 'moderate',
  dietary_preference: profile?.dietary_preference ?? 'Normal',
  weight_goal: profile?.weight_goal ?? 'maintain',
  prefer_local_food: profile?.prefer_local_food ?? false,
  allergies: profile?.allergies ?? [],
  halal_only: profile?.halal_only ?? false,
});

export const ProfileForm = () => {
  const { profile, save } = useProfile();
  const [step, setStep] = useState(1);
  const [metrics, setMetrics] = useState(() => getInitialMetrics(profile));
  const [choices, setChoices] = useState(() => getInitialChoices(profile));
  const [validationError, setValidationError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateMetric = (key: keyof Metrics, value: string) => {
    setMetrics((current) => ({ ...current, [key]: value }));
    setValidationError('');
  };

  const updateChoice = <K extends keyof Choices>(key: K, value: Choices[K]) =>
    setChoices((current) => ({ ...current, [key]: value }));

  const handleMetricsNext = () => {
    const error = validateBodyMetrics(metrics.age, metrics.heightCm, metrics.weightKg);
    setValidationError(error);
    if (!error) setStep(2);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await save({
        ...choices,
        age: Number(metrics.age),
        height_cm: Number(metrics.heightCm),
        weight_kg: Number(metrics.weightKg),
      });
      router.push('/(tabs)/planner');
    } catch (error) {
      console.error('Could not save the profile:', error);
      const message = error instanceof Error ? error.message : 'Please try again.';
      Alert.alert('Could not save your profile', message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <HomeHeader step={step} totalSteps={TOTAL_STEPS} />

      <View style={styles.steps}>
        {step === 1 && (
          <FormStep
            key="metrics"
            title="Your Body Metrics"
            buttonLabel="Next"
            onSubmit={handleMetricsNext}
          >
            <View style={styles.metricsRow}>
              {METRIC_FIELDS.map(({ key, label, placeholder }) => (
                <View key={key} style={styles.metricBox}>
                  <Text style={styles.label}>{label}</Text>
                  <TextInput
                    style={styles.metricInput}
                    value={metrics[key]}
                    onChangeText={(value) => updateMetric(key, value)}
                    placeholder={placeholder}
                    accessibilityLabel={label}
                    keyboardType="number-pad"
                    maxLength={3}
                  />
                </View>
              ))}
            </View>
            {validationError ? <Text style={styles.error}>{validationError}</Text> : null}

            <Text style={[styles.label, styles.labelSpaced]}>Gender</Text>
            <PillGroup
              options={GENDERS}
              selected={choices.gender}
              onSelect={(value) => updateChoice('gender', value)}
              getLabel={formatLabel}
            />
          </FormStep>
        )}

        {step === 2 && (
          <FormStep
            key="lifestyle"
            title="Lifestyle & Diet"
            buttonLabel="Next"
            onSubmit={() => setStep(3)}
            onBack={() => setStep(1)}
          >
            <Text style={styles.label}>Activity Level</Text>
            <PillGroup
              options={ACTIVITY_LEVELS}
              selected={choices.activity_level}
              onSelect={(value) => updateChoice('activity_level', value)}
              getLabel={formatLabel}
            />

            <Text style={[styles.label, styles.labelSpaced]}>Dietary Preference</Text>
            <PillGroup
              options={DIETARY_PREFERENCES}
              selected={choices.dietary_preference}
              onSelect={(value) => updateChoice('dietary_preference', value)}
              getLabel={formatLabel}
            />

            <Text style={[styles.label, styles.labelSpaced]}>Food Preference</Text>
            <PillGroup
              options={[false, true]}
              selected={choices.prefer_local_food}
              onSelect={(value) => updateChoice('prefer_local_food', value)}
              getLabel={(isLocal) => (isLocal ? 'Local Food' : 'Global Food')}
            />
          </FormStep>
        )}

        {step === 3 && (
          <FormStep
            key="restrictions"
            title="Allergies & Halal"
            buttonLabel="Next"
            onSubmit={() => setStep(4)}
            onBack={() => setStep(2)}
          >
            <Text style={styles.label}>Allergies (choose all that apply)</Text>
            <MultiPillGroup
              options={ALLERGENS}
              selected={choices.allergies}
              onChange={(value) => updateChoice('allergies', value)}
              getLabel={formatLabel}
            />

            <Text style={[styles.label, styles.labelSpaced]}>Halal</Text>
            <PillGroup
              options={[false, true]}
              selected={choices.halal_only}
              onSelect={(value) => updateChoice('halal_only', value)}
              getLabel={(isHalal) => (isHalal ? 'No Pork or Alcohol' : 'No Restriction')}
            />

            <FoodSafetyNote allergies={choices.allergies} halalOnly={choices.halal_only} />
          </FormStep>
        )}

        {step === 4 && (
          <FormStep
            key="goal"
            title="Your Goal"
            buttonLabel="Generate Meal Plan"
            onSubmit={handleSubmit}
            onBack={() => setStep(3)}
            isSubmitting={isSubmitting}
          >
            <Text style={styles.label}>Weight Goal</Text>
            <PillGroup
              options={WEIGHT_GOALS}
              selected={choices.weight_goal}
              onSelect={(value) => updateChoice('weight_goal', value)}
              getLabel={formatLabel}
            />
          </FormStep>
        )}
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  steps: {
    minHeight: 280,
    marginBottom: 60,
    bottom: 10,
  },
  label: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    fontWeight: '800',
    color: '#64748B',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  labelSpaced: {
    marginTop: 20,
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  metricBox: {
    flex: 1,
  },
  metricInput: {
    fontFamily: FONTS.black,
    backgroundColor: '#F1F5F9',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 12,
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.textMain,
    textAlign: 'center',
  },
  error: {
    marginTop: 12,
    color: '#DC2626',
    fontFamily: FONTS.medium,
    fontSize: 13,
    lineHeight: 18,
  },
});
