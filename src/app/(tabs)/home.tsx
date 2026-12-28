import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { ProfileForm } from '@/components/home/ProfileForm';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { LoadingMessage } from '@/components/ui/LoadingMessage';
import { COLORS } from '@/constants/theme';
import { useProfile } from '@/contexts/ProfileContext';

export default function HomeScreen() {
  const { profile, status, reload } = useProfile();
  const hasCheckedProfile = useRef(false);

  // Returning users go straight to their plan, but only once, so they can
  // still come back to this tab to edit their details.
  useEffect(() => {
    if (status !== 'ready' || hasCheckedProfile.current) return;
    hasCheckedProfile.current = true;
    if (profile) router.replace('/(tabs)/planner');
  }, [status, profile]);

  if (status !== 'ready') {
    return (
      <View style={styles.centered}>
        {status === 'loading' ? (
          <LoadingMessage message="Loading your profile..." />
        ) : (
          <ErrorMessage message="We could not load your profile." onRetry={reload} />
        )}
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <ProfileForm />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: COLORS.bg,
  },
  content: {
    padding: 24,
    paddingTop: 80,
    paddingBottom: 40,
    flexGrow: 1,
  },
});
