import { FontAwesome } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { AUTH_COLORS, FONTS } from '@/constants/theme';

type Props = {
  provider: string;
  icon: ReactNode;
  /** This button's sign-in is in progress. */
  isLoading: boolean;
  /** Any sign-in is in progress. */
  isDisabled: boolean;
  delay: number;
  onPress: () => void;
};

export const SocialButton = ({
  provider,
  icon,
  isLoading,
  isDisabled,
  delay,
  onPress,
}: Props) => (
  <Animated.View entering={FadeInDown.duration(600).delay(delay)}>
    <Pressable
      disabled={isDisabled}
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        pressed && styles.buttonPressed,
        isDisabled && styles.buttonDisabled,
      ]}
    >
      <View style={styles.icon}>{icon}</View>
      <Text style={styles.text}>
        {isLoading ? 'Connecting account...' : `Continue with ${provider}`}
      </Text>
      {isLoading ? (
        <ActivityIndicator size="small" color={AUTH_COLORS.accent} />
      ) : (
        <FontAwesome name="arrow-right" size={14} color={AUTH_COLORS.textMuted} />
      )}
    </Pressable>
  </Animated.View>
);

const styles = StyleSheet.create({
  button: {
    height: 58,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    backgroundColor: AUTH_COLORS.white,
    borderWidth: 1,
    borderColor: AUTH_COLORS.border,
    paddingHorizontal: 18,
    shadowColor: '#0F172A',
    shadowOpacity: 0.02,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  buttonPressed: {
    transform: [{ scale: 0.98 }],
    backgroundColor: '#F8FAFC',
    borderColor: '#CBD5E1',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  icon: {
    height: 32,
    width: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontFamily: FONTS.bold,
    marginLeft: 14,
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: AUTH_COLORS.textDark,
  },
});
