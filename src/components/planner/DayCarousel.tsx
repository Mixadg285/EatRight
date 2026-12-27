import { useState } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { COLORS, FONTS } from '@/constants/theme';
import type { DayPlan } from '@/types/mealPlan';

import { MealCard } from './MealCard';

type Props = {
  plans: DayPlan[];
  /** Horizontal padding of the screen around the carousel, on each side. */
  screenPadding: number;
};

const LegendItem = ({ label, color }: { label: string; color: string }) => (
  <>
    <View style={[styles.legendDot, { backgroundColor: color }]} />
    <Text style={styles.legendText}>{label}</Text>
  </>
);

/** Swipeable pages, one per day. */
export const DayCarousel = ({ plans, screenPadding }: Props) => {
  const { width } = useWindowDimensions();
  const pageWidth = width - 2 * screenPadding;
  const [dayIndex, setDayIndex] = useState(0);

  return (
    <View>
      <View style={styles.header}>
        <Text style={styles.dayText}>
          Day {dayIndex + 1} of {plans.length}
        </Text>
        <View style={styles.legend}>
          <LegendItem label="Local" color="#EA580C" />
          <LegendItem label="Global" color="#2563EB" />
        </View>
      </View>

      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(event) =>
          setDayIndex(Math.round(event.nativeEvent.contentOffset.x / pageWidth))
        }
      >
        {plans.map((plan, index) => (
          <View key={index} style={{ width: pageWidth }}>
            {Object.entries(plan.meal_plan).map(([meal, items], mealIndex) => (
              <MealCard key={meal} title={meal} items={items} index={mealIndex} />
            ))}
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 6,
  },
  dayText: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    color: COLORS.textMain,
  },
  legend: {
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
