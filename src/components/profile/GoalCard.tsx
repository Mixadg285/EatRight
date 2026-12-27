import { StyleSheet, Text, View } from 'react-native';

import { COLORS, FONTS } from '@/constants/theme';

export const GoalCard = ({ goal }: { goal: string }) => (
  <View style={styles.card}>
    <Text style={styles.label}>CURRENT GOAL</Text>
    <Text style={styles.value}>{goal}</Text>
    <Text style={styles.description}>
      Based on your preference, we tailor your daily calories and meal suggestions to help you
      achieve this.
    </Text>
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.emeraldDeep,
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#0F172A',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  label: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: COLORS.emeraldLight,
    letterSpacing: 1.4,
  },
  value: {
    fontFamily: FONTS.black,
    fontSize: 28,
    color: COLORS.white,
    letterSpacing: -0.5,
    marginTop: 6,
  },
  description: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    lineHeight: 18,
    marginTop: 8,
  },
});
