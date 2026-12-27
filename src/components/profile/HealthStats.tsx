import { StyleSheet, Text, View } from 'react-native';

import { COLORS, FONTS } from '@/constants/theme';
import type { UserProfile } from '@/types/profile';
import { calculateBMI, getBMIStatus } from '@/utils/nutrition';

type StatCardProps = {
  label: string;
  value?: number | null;
  unit?: string;
  note?: string;
};

const StatCard = ({ label, value, unit, note }: StatCardProps) => (
  <View style={styles.card}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.value}>
      {value ?? '--'}
      {unit && <Text style={styles.unit}> {unit}</Text>}
    </Text>
    {note && <Text style={styles.note}>{note}</Text>}
  </View>
);

type Props = {
  profile: UserProfile | null;
  dailyCalories?: number;
};

export const HealthStats = ({ profile, dailyCalories }: Props) => {
  const bmi = profile ? calculateBMI(profile.weight_kg, profile.height_cm) : null;

  return (
    <View style={styles.grid}>
      <StatCard label="Weight" value={profile?.weight_kg} unit="kg" />
      <StatCard label="Height" value={profile?.height_cm} unit="cm" />
      <StatCard label="BMI" value={bmi} note={bmi === null ? 'No data' : getBMIStatus(bmi)} />
      <StatCard
        label="Daily Calorie Target"
        value={dailyCalories === undefined ? null : Math.ceil(dailyCalories)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  card: {
    flexBasis: '48%',
    backgroundColor: COLORS.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
  },
  label: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1.1,
  },
  value: {
    fontFamily: FONTS.black,
    fontSize: 22,
    color: COLORS.textMain,
    marginTop: 4,
    letterSpacing: -0.4,
  },
  unit: {
    fontSize: 14,
    fontFamily: FONTS.medium,
    color: COLORS.textMuted,
  },
  note: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
});
