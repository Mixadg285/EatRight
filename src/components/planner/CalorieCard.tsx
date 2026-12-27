import { StyleSheet, Text } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { COLORS, FONTS } from '@/constants/theme';

export const CalorieCard = ({ calories }: { calories?: number }) => (
  <Animated.View entering={FadeInDown.duration(600).delay(150)} style={styles.card}>
    <Text style={styles.label}>PREDICTED CALORIES</Text>
    <Text style={styles.value}>
      {calories?.toFixed(0) ?? '—'}
      <Text style={styles.unit}> kcal/day</Text>
    </Text>
    <Text style={styles.description}>
      Calculated balance optimized for target metabolic output.
    </Text>
  </Animated.View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.emeraldDeep,
    borderRadius: 24,
    padding: 24,
    marginBottom: 24,
    overflow: 'hidden',
    shadowColor: COLORS.emeraldDeep,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 4,
  },
  label: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.emeraldLight,
    letterSpacing: 1.5,
  },
  value: {
    fontFamily: FONTS.black,
    fontSize: 38,
    fontWeight: '600',
    color: COLORS.white,
    marginTop: 6,
    letterSpacing: -1,
  },
  unit: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.emeraldLight,
  },
  description: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.75)',
    marginTop: 8,
    lineHeight: 18,
  },
});
