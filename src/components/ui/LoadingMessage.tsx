import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { COLORS, FONTS } from '@/constants/theme';

const SLOW_AFTER_MS = 5000;

/** Spinner with a message, and an explanation if the wait is long. */
export const LoadingMessage = ({ message }: { message: string }) => {
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={COLORS.emerald} />
      <Text style={styles.text}>{message}</Text>
      {isSlow && (
        <Text style={styles.text}>The server is waking up. This can take about a minute.</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  text: {
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
});
