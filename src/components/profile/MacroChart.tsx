import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

import { COLORS, FONTS, MACRO_COLORS } from '@/constants/theme';
import type { MacroTotals } from '@/utils/nutrition';

import { SectionCard } from './SectionCard';

const RADIUS = 60;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** Donut chart of the protein, carbs and fat in one day's plan. */
export const MacroChart = ({ totals }: { totals: MacroTotals }) => {
  const totalGrams = totals.protein + totals.carbs + totals.fats;
  const macros = [
    { label: 'Protein', grams: totals.protein, color: MACRO_COLORS.protein, before: 0 },
    { label: 'Carbs', grams: totals.carbs, color: MACRO_COLORS.carbs, before: totals.protein },
    {
      label: 'Fats',
      grams: totals.fats,
      color: MACRO_COLORS.fats,
      before: totals.protein + totals.carbs,
    },
  ];
  const toArc = (grams: number) => (grams / (totalGrams || 1)) * CIRCUMFERENCE;

  return (
    <SectionCard
      title="Daily Macronutrients"
      subtitle="Protein, Carbs, and Fat distribution"
      icon="pie-chart"
      iconColor={COLORS.emeraldDeep}
    >
      <View style={styles.row}>
        <View style={styles.chart}>
          <Svg width={180} height={180} viewBox="0 0 180 180">
            <G rotation="-90" origin="90, 90">
              {macros.map(({ label, grams, color, before }) => (
                <Circle
                  key={label}
                  cx="90"
                  cy="90"
                  r={RADIUS}
                  fill="none"
                  stroke={color}
                  strokeWidth="24"
                  strokeLinecap="round"
                  strokeDasharray={`${toArc(grams)} ${CIRCUMFERENCE}`}
                  strokeDashoffset={-toArc(before)}
                />
              ))}
            </G>
          </Svg>
          <View style={styles.center}>
            <Text style={styles.centerValue}>{totalGrams.toFixed(0)}</Text>
            <Text style={styles.centerUnit}>g macros</Text>
          </View>
        </View>

        <View style={styles.legend}>
          {macros.map(({ label, grams, color }) => (
            <View key={label} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: color }]} />
              <Text style={styles.legendText}>
                {label} {grams.toFixed(1)}g
              </Text>
            </View>
          ))}
        </View>
      </View>
    </SectionCard>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    marginTop: 4,
  },
  chart: {
    width: 180,
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerValue: {
    fontFamily: FONTS.black,
    fontSize: 22,
    color: COLORS.textMain,
  },
  centerUnit: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  legend: {
    flex: 1,
    justifyContent: 'center',
    gap: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: COLORS.textMuted,
  },
});
