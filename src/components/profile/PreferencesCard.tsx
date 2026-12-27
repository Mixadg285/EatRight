import { Fragment } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { COLORS, FONTS } from '@/constants/theme';
import type { UserProfile } from '@/types/profile';
import { formatLabel, formatSentence } from '@/utils/format';

import { SectionCard } from './SectionCard';

export const PreferencesCard = ({ profile }: { profile: UserProfile | null }) => {
  const rows = [
    { label: 'Activity Level', value: formatSentence(profile?.activity_level) },
    { label: 'Dietary Preference', value: formatSentence(profile?.dietary_preference) },
    { label: 'Prefer Local Food', value: profile?.prefer_local_food ? 'Yes' : 'No' },
    { label: 'Allergies', value: profile?.allergies.map(formatLabel).join(', ') || 'None' },
    { label: 'No Pork or Alcohol', value: profile?.halal_only ? 'Yes' : 'No' },
  ];

  return (
    <SectionCard title="Diet & Lifestyle" icon="sliders" iconColor={COLORS.textMuted}>
      {rows.map(({ label, value }, index) => (
        <Fragment key={label}>
          {index > 0 && <View style={styles.divider} />}
          <View style={styles.row}>
            <Text style={styles.label}>{label}</Text>
            <Text style={styles.value}>{value}</Text>
          </View>
        </Fragment>
      ))}
    </SectionCard>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 8,
  },
  label: {
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.textMuted,
  },
  value: {
    flexShrink: 1,
    textAlign: 'right',
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: COLORS.textMain,
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 4,
  },
});
