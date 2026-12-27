import { FontAwesome } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { COLORS, FONTS, MACRO_COLORS } from '@/constants/theme';
import type { MealItem } from '@/types/mealPlan';

type MacroBadgeProps = { text: string; color: string; background: string };

const MacroBadge = ({ text, color, background }: MacroBadgeProps) => (
  <View style={[styles.badge, { backgroundColor: background }]}>
    <Text style={[styles.badgeText, { color }]}>{text}</Text>
  </View>
);

const FoodRow = ({ item, isLast }: { item: MealItem; isLast: boolean }) => (
  <View
    style={[
      styles.food,
      isLast && styles.lastFood,
      item.Food_type === 'Local' ? styles.localFood : styles.globalFood,
    ]}
  >
    <Text style={styles.foodName}>{item.Food_name}</Text>
    <View style={styles.badgeRow}>
      <MacroBadge text={`${item.Calories.toFixed(0)} kcal`} color="#475569" background="#EEF2F6" />
      <MacroBadge
        text={`P: ${item.Protein.toFixed(1)}g`}
        color={MACRO_COLORS.protein}
        background="#EFF6FF"
      />
      <MacroBadge
        text={`C: ${item.Carbohydrates.toFixed(1)}g`}
        color={MACRO_COLORS.carbs}
        background="#FFF7ED"
      />
      <MacroBadge
        text={`F: ${item.Fats.toFixed(1)}g`}
        color={MACRO_COLORS.fats}
        background="#FDF4FF"
      />
    </View>
  </View>
);

type Props = {
  title: string;
  items: MealItem[];
  /** Position in the list, used to stagger the entrance animation. */
  index: number;
};

export const MealCard = ({ title, items, index }: Props) => (
  <Animated.View
    entering={FadeInDown.duration(600).delay(200 + index * 100)}
    style={styles.card}
  >
    <View style={styles.header}>
      <FontAwesome name="cutlery" size={14} color={COLORS.emerald} />
      <Text style={styles.title}>{title.toUpperCase()}</Text>
    </View>

    {items.length > 0 ? (
      items.map((item, itemIndex) => (
        <FoodRow key={item.Food_name} item={item} isLast={itemIndex === items.length - 1} />
      ))
    ) : (
      <Text style={styles.empty}>No matching food found for this meal.</Text>
    )}
  </Animated.View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 10,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 12,
    marginBottom: 14,
  },
  title: {
    fontFamily: FONTS.black,
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textMain,
    letterSpacing: 1,
  },
  food: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
    borderLeftWidth: 3,
  },
  lastFood: {
    borderBottomWidth: 0,
    paddingBottom: 2,
  },
  localFood: {
    borderLeftColor: '#DC2626',
    backgroundColor: 'rgba(254, 226, 226, 0.12)',
  },
  globalFood: {
    borderLeftColor: '#0284C7',
    backgroundColor: 'rgba(219, 234, 254, 0.12)',
  },
  foodName: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textMain,
    marginLeft: 10,
    marginBottom: 4,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
    marginLeft: 8,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    fontWeight: '600',
  },
  empty: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textMuted,
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: 10,
  },
});
