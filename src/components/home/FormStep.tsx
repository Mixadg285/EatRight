import { FontAwesome } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import Animated, { FadeInRight, FadeOutLeft } from 'react-native-reanimated';

import { COLORS, FONTS } from '@/constants/theme';

type Props = {
  title: string;
  buttonLabel: string;
  onSubmit: () => void;
  onBack?: () => void;
  isSubmitting?: boolean;
  children: ReactNode;
};

/** Card for one step of the profile form, with its back and next buttons. */
export const FormStep = ({
  title,
  buttonLabel,
  onSubmit,
  onBack,
  isSubmitting = false,
  children,
}: Props) => (
  <Animated.View
    entering={FadeInRight.duration(400)}
    exiting={FadeOutLeft.duration(300)}
    style={styles.card}
  >
    {onBack && (
      <Pressable
        style={styles.backButton}
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel="Back"
      >
        <FontAwesome name="chevron-circle-left" size={30} color={COLORS.emerald} />
      </Pressable>
    )}
    <Text style={styles.title}>{title}</Text>

    {children}

    <Pressable
      style={[styles.button, isSubmitting && styles.buttonDisabled]}
      onPress={onSubmit}
      disabled={isSubmitting}
      accessibilityRole="button"
    >
      {isSubmitting ? (
        <ActivityIndicator color={COLORS.white} size="small" />
      ) : (
        <Text style={styles.buttonText}>{buttonLabel}</Text>
      )}
    </Pressable>
  </Animated.View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 24,
    padding: 22,
    marginBottom: 20,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 12,
    elevation: 3,
  },
  backButton: {
    marginBottom: 10,
    paddingVertical: 2,
    alignItems: 'flex-end',
    flexDirection: 'row',
  },
  title: {
    fontFamily: FONTS.bold,
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textMain,
    marginBottom: 18,
  },
  button: {
    marginTop: 20,
    backgroundColor: COLORS.emerald,
    borderRadius: 18,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.emerald,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 4,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    fontFamily: FONTS.bold,
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
