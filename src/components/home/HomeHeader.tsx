import { useClerk, useUser } from '@clerk/expo';
import { FontAwesome } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { COLORS, FONTS } from '@/constants/theme';

type Props = {
  step: number;
  totalSteps: number;
};

export const HomeHeader = ({ step, totalSteps }: Props) => {
  const { user } = useUser();
  const { signOut } = useClerk();
  const progress = useSharedValue(step / totalSteps);

  useEffect(() => {
    progress.value = withTiming(step / totalSteps, { duration: 300 });
  }, [step, totalSteps, progress]);

  const progressStyle = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));

  const handleSignOut = async () => {
    try {
      await signOut();
      router.push('/(auth)/sign-in');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <Animated.View style={styles.header} entering={FadeInDown.duration(800).delay(100)}>
      <View style={styles.topRow}>
        <Text style={styles.tag}>Personalized nutrition ready for you</Text>
        <Pressable
          onPress={handleSignOut}
          accessibilityRole="button"
          accessibilityLabel="Sign out"
          style={({ pressed }) => [styles.signOutButton, pressed && styles.signOutButtonPressed]}
        >
          <FontAwesome name="sign-out" size={20} width={20} color={COLORS.white} />
        </Pressable>
      </View>
      <View style={styles.divider} />
      <Text style={styles.greeting}>
        Hi, {user?.primaryEmailAddress?.emailAddress.split('@')[0]}
      </Text>
      <Text style={styles.title}>Let&apos;s build your plan</Text>
      <Text style={styles.subtitle}>
        Tell us a bit about yourself so we can tailor the perfect diet for your goals.
      </Text>
      <View style={styles.progressTrack}>
        <Animated.View style={[styles.progressFill, progressStyle]} />
      </View>
      <Text style={styles.progressText}>
        Step {step} of {totalSteps}
      </Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  header: {
    marginBottom: 24,
    backgroundColor: COLORS.card,
    borderRadius: 24,
    padding: 26,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.12)',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 16,
  },
  tag: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.emeraldDeep,
  },
  signOutButton: {
    backgroundColor: COLORS.emerald,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  signOutButtonPressed: {
    transform: [{ scale: 0.96 }],
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.08)',
    marginBottom: 16,
    borderRadius: 1,
  },
  greeting: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    color: COLORS.emeraldDeep,
    fontWeight: '700',
    marginBottom: 4,
    textTransform: 'capitalize',
  },
  title: {
    fontFamily: FONTS.black,
    fontSize: 32,
    fontWeight: '900',
    color: COLORS.textMain,
    marginBottom: 8,
    letterSpacing: -0.8,
  },
  subtitle: {
    fontFamily: FONTS.regular,
    fontSize: 15,
    color: COLORS.textMuted,
    lineHeight: 22,
    marginBottom: 20,
  },
  progressTrack: {
    height: 6,
    backgroundColor: COLORS.border,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.emerald,
    borderRadius: 3,
  },
  progressText: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'right',
  },
});
