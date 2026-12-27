import { FontAwesome } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { COLORS, FONTS } from '@/constants/theme';
import type { Allergen } from '@/types/profile';

type Props = {
  allergies: readonly Allergen[];
  halalOnly: boolean;
};

/** Says what the filters cannot guarantee. Shown only when one is in use. */
export const FoodSafetyNote = ({ allergies, halalOnly }: Props) => {
  const notes = [
    allergies.length > 0 &&
      'Allergens are estimated from dish names, not full ingredient lists. Always check the ingredients before you eat.',
    halalOnly &&
      'Halal leaves out dishes usually made with pork or alcohol. Check that meat comes from a halal source.',
  ].filter((note) => note !== false);

  if (notes.length === 0) return null;

  return (
    <View style={styles.container}>
      <FontAwesome name="exclamation-triangle" size={14} color="#B45309" style={styles.icon} />
      <View style={styles.notes}>
        {notes.map((note) => (
          <Text key={note} style={styles.text}>
            {note}
          </Text>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#FFFBEB',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginVertical: 16,
    gap: 10,
  },
  icon: {
    marginTop: 2,
  },
  notes: {
    flex: 1,
    gap: 6,
  },
  text: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.textMain,
  },
});
