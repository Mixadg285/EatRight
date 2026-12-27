import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { COLORS, FONTS } from '@/constants/theme';

type PillProps = {
  label: string;
  isSelected: boolean;
  onPress: () => void;
  role?: 'radio' | 'checkbox';
};

const Pill = ({ label, isSelected, onPress, role = 'radio' }: PillProps) => {
  const progress = useSharedValue(isSelected ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(isSelected ? 1 : 0, { duration: 250 });
  }, [isSelected, progress]);

  const pillStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [COLORS.pillBg, COLORS.emeraldLight],
    ),
    borderColor: interpolateColor(progress.value, [0, 1], [COLORS.border, COLORS.emerald]),
  }));

  const textStyle = useAnimatedStyle(() => ({
    color: interpolateColor(progress.value, [0, 1], [COLORS.textMuted, COLORS.emeraldDeep]),
  }));

  return (
    <Animated.View style={[styles.pill, pillStyle]}>
      <Pressable
        onPress={onPress}
        style={styles.pressable}
        accessibilityRole={role}
        accessibilityState={{ checked: isSelected }}
      >
        <Animated.Text style={[styles.text, textStyle]}>{label}</Animated.Text>
      </Pressable>
    </Animated.View>
  );
};

type PillGroupProps<T> = {
  options: readonly T[];
  selected: T;
  onSelect: (option: T) => void;
  getLabel: (option: T) => string;
};

/** A row of pills where exactly one option is selected. */
export function PillGroup<T extends string | boolean>({
  options,
  selected,
  onSelect,
  getLabel,
}: PillGroupProps<T>) {
  return (
    <View style={styles.group}>
      {options.map((option) => (
        <Pill
          key={String(option)}
          label={getLabel(option)}
          isSelected={option === selected}
          onPress={() => onSelect(option)}
        />
      ))}
    </View>
  );
}

type MultiPillGroupProps<T> = {
  options: readonly T[];
  selected: readonly T[];
  onChange: (selected: T[]) => void;
  getLabel: (option: T) => string;
};

/** Pills where any number of options can be selected. */
export function MultiPillGroup<T extends string>({
  options,
  selected,
  onChange,
  getLabel,
}: MultiPillGroupProps<T>) {
  const toggle = (option: T) =>
    onChange(
      selected.includes(option)
        ? selected.filter((item) => item !== option)
        : [...selected, option],
    );

  return (
    <View style={styles.group}>
      {options.map((option) => (
        <Pill
          key={option}
          role="checkbox"
          label={getLabel(option)}
          isSelected={selected.includes(option)}
          onPress={() => toggle(option)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pill: {
    borderRadius: 16,
    borderWidth: 1.5,
    overflow: 'hidden',
    elevation: 1,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
  },
  pressable: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  text: {
    fontFamily: FONTS.medium,
    fontSize: 14,
    fontWeight: '600',
  },
});
