import { useAuth } from '@clerk/expo';
import { Redirect } from 'expo-router';
import { NativeTabs } from 'expo-router/native-tabs';
import { useColorScheme } from 'react-native';

import { MealPlanProvider } from '@/contexts/MealPlanContext';
import { ProfileProvider } from '@/contexts/ProfileContext';

export default function TabsLayout() {
  const { isSignedIn, isLoaded } = useAuth();
  const isDark = useColorScheme() === 'dark';

  if (!isLoaded) {
    return null;
  }

  if (!isSignedIn) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  return (
    <ProfileProvider>
      <MealPlanProvider>
        <NativeTabs tintColor={isDark ? 'hsl(142 70% 54%)' : 'hsl(147 75% 33%)'}>
          <NativeTabs.Trigger name="home">
            <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
            <NativeTabs.Trigger.Icon
              sf={{ default: 'house', selected: 'house.fill' }}
              md="home"
            />
          </NativeTabs.Trigger>

          <NativeTabs.Trigger name="planner">
            <NativeTabs.Trigger.Label>Planner</NativeTabs.Trigger.Label>
            <NativeTabs.Trigger.Icon
              sf={{ default: 'l.joystick', selected: 'l.joystick.fill' }}
              md="restaurant_menu"
            />
          </NativeTabs.Trigger>

          <NativeTabs.Trigger name="profile">
            <NativeTabs.Trigger.Label>Profile</NativeTabs.Trigger.Label>
            <NativeTabs.Trigger.Icon
              sf={{ default: 'person', selected: 'person.fill' }}
              md="person"
            />
          </NativeTabs.Trigger>
        </NativeTabs>
      </MealPlanProvider>
    </ProfileProvider>
  );
}
