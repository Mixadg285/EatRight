import { useAuth } from '@clerk/expo';
import { router } from 'expo-router';
import React, { useEffect } from 'react';
import { FlatList, StyleSheet, View, ListViewToken } from 'react-native';
import Animated, {
  useAnimatedRef,
  useAnimatedScrollHandler,
  useSharedValue,
} from 'react-native-reanimated';

import OnboardingButton from '@/components/onboarding/OnboardingButton';
import OnboardingSlide from '@/components/onboarding/OnboardingSlide';
import Pagination from '@/components/onboarding/Pagination';
import { ONBOARDING_SLIDES, type OnboardingSlideData } from '@/constants/onboarding';

const OnboardingScreen = () => {
  const { isSignedIn, isLoaded } = useAuth();
  const flatListRef = useAnimatedRef<FlatList<OnboardingSlideData>>();
  const x = useSharedValue(0);
  const flatListIndex = useSharedValue(0);

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      // Replace, so the back button does not return to onboarding.
      router.replace('/(tabs)/home');
    }
  }, [isLoaded, isSignedIn]);

  const onViewableItemsChanged = ({
    viewableItems,
  }: {
    viewableItems: ListViewToken[];
  }) => {
    const index = viewableItems[0]?.index;
    if (index != null) {
      flatListIndex.value = index;
    }
  };

  const onScroll = useAnimatedScrollHandler({
    onScroll: event => {
      x.value = event.contentOffset.x;
    },
  });

  if (!isLoaded || isSignedIn) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Animated.FlatList
        ref={flatListRef}
        onScroll={onScroll}
        data={ONBOARDING_SLIDES}
        renderItem={({item, index}) => {
          return <OnboardingSlide item={item} index={index} x={x} />;
        }}
        keyExtractor={item => item.id.toString()}
        scrollEventThrottle={16}
        horizontal={true}
        bounces={false}
        pagingEnabled={true}
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{
          minimumViewTime: 300,
          viewAreaCoveragePercentThreshold: 10,
        }}
      />
      <View style={styles.bottomContainer}>
        <Pagination data={ONBOARDING_SLIDES} x={x} />
        <OnboardingButton
          flatlistRef={flatListRef}
          flatlistIndex={flatListIndex}
          dataLength={ONBOARDING_SLIDES.length}
          x={x}
        />
      </View>
    </View>
  );
};

export default OnboardingScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  bottomContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 30,
    paddingVertical: 30,
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
  },
});
