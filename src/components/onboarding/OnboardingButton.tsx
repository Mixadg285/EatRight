import { router } from 'expo-router';
import React from 'react';
import { FlatList, StyleSheet, TouchableWithoutFeedback, useWindowDimensions } from 'react-native';
import Animated, {
  AnimatedRef,
  interpolateColor,
  SharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import type { OnboardingSlideData } from '@/constants/onboarding';

type Props = {
  dataLength: number;
  flatlistIndex: SharedValue<number>;
  flatlistRef: AnimatedRef<FlatList<OnboardingSlideData>>;
  x: SharedValue<number>;
};

/** Round "next" button that grows into "Get Started!" on the last slide. */
const OnboardingButton = ({ dataLength, flatlistIndex, flatlistRef, x }: Props) => {
  const { width: SCREEN_WIDTH } = useWindowDimensions();

  const buttonAnimationStyle = useAnimatedStyle(() => ({
    width: flatlistIndex.value === dataLength - 1 ? withSpring(140) : withSpring(60),
  }));

  const arrowAnimationStyle = useAnimatedStyle(() => {
    const isLast = flatlistIndex.value === dataLength - 1;
    return {
      opacity: withTiming(isLast ? 0 : 1),
      transform: [{ translateX: withTiming(isLast ? 50 : 0) }],
    };
  });

  const textAnimationStyle = useAnimatedStyle(() => {
    const isLast = flatlistIndex.value === dataLength - 1;
    return {
      opacity: withTiming(isLast ? 1 : 0),
      transform: [{ translateX: withTiming(isLast ? 0 : -100) }],
    };
  });

  const animatedColor = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      x.value,
      [0, SCREEN_WIDTH, 2 * SCREEN_WIDTH],
      ['#059669', '#064E3B', '#059669'],
    ),
  }));

  const handlePress = () => {
    if (flatlistIndex.value < dataLength - 1) {
      flatlistRef.current?.scrollToIndex({ index: flatlistIndex.value + 1 });
    } else {
      router.replace('/(tabs)/home');
    }
  };

  return (
    <TouchableWithoutFeedback onPress={handlePress}>
      <Animated.View style={[styles.container, animatedColor, buttonAnimationStyle]}>
        <Animated.Text style={[styles.buttonText, textAnimationStyle]}> Get Started!</Animated.Text>
        <Animated.Image
          source={require('@assets/images/arrow-icon.png')}
          style={[styles.arrowIcon, arrowAnimationStyle]}
        />
      </Animated.View>
    </TouchableWithoutFeedback>
  );
};

export default OnboardingButton;

const styles = StyleSheet.create({
  arrowIcon: {
    position: 'absolute',
    width: 30,
    height: 30,
  },
  container: {
    padding: 10,
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    width: 60,
    height: 60,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
    position: 'absolute',
  },
});
