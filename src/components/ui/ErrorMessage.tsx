import { FontAwesome } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { COLORS, FONTS } from '@/constants/theme';

type Props = {
  message: string;
  onRetry: () => void;
};

export const ErrorMessage = ({ message, onRetry }: Props) => (
  <Animated.View entering={FadeIn.duration(400)} style={styles.container}>
    <FontAwesome name="exclamation-circle" size={16} color={COLORS.danger} />
    <Text style={styles.message}>{message}</Text>
    <Pressable onPress={onRetry} hitSlop={12} accessibilityRole="button">
      <Text style={styles.retry}>Try again</Text>
    </Pressable>
  </Animated.View>
);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.dangerLight,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 14,
    gap: 8,
    marginBottom: 20,
  },
  message: {
    flex: 1,
    fontFamily: FONTS.medium,
    color: COLORS.danger,
    fontSize: 13,
    fontWeight: '600',
  },
  retry: {
    fontFamily: FONTS.bold,
    color: COLORS.danger,
    fontSize: 13,
    textDecorationLine: 'underline',
  },
});
