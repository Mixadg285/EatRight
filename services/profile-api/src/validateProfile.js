// These limits match the form in the mobile app (src/utils/validation.ts).
const NUMBER_FIELDS = {
  age: { min: 16, max: 100, integer: true },
  height_cm: { min: 100, max: 250 },
  weight_kg: { min: 20, max: 300 },
};

const CHOICE_FIELDS = {
  gender: ['male', 'female'],
  activity_level: ['sedentary', 'lightly_active', 'moderate', 'active', 'very_active'],
  dietary_preference: ['Normal', 'vegetarian', 'vegan'],
  weight_goal: ['weight_gain', 'weight_loss', 'maintain'],
};

const BOOLEAN_FIELDS = ['prefer_local_food', 'halal_only'];

const ALLERGENS = [
  'peanuts',
  'tree_nuts',
  'milk',
  'eggs',
  'fish',
  'shellfish',
  'soy',
  'gluten',
  'sesame',
];

/** Returns the known profile fields, or a list of what is wrong with them. */
function validateProfile(body) {
  const input = body ?? {};
  const profile = {};
  const errors = [];

  for (const [field, { min, max, integer }] of Object.entries(NUMBER_FIELDS)) {
    const value = input[field];
    const isValid = integer ? Number.isInteger(value) : Number.isFinite(value);
    if (!isValid || value < min || value > max) {
      errors.push(`${field} must be ${integer ? 'a whole number' : 'a number'} between ${min} and ${max}`);
    }
    profile[field] = value;
  }

  for (const [field, choices] of Object.entries(CHOICE_FIELDS)) {
    if (!choices.includes(input[field])) {
      errors.push(`${field} must be one of: ${choices.join(', ')}`);
    }
    profile[field] = input[field];
  }

  for (const field of BOOLEAN_FIELDS) {
    if (typeof input[field] !== 'boolean') {
      errors.push(`${field} must be true or false`);
    }
    profile[field] = input[field];
  }

  // Required, so that a client that forgets it cannot silently erase allergies.
  const { allergies } = input;
  if (Array.isArray(allergies) && allergies.every((item) => ALLERGENS.includes(item))) {
    profile.allergies = [...new Set(allergies)];
  } else {
    errors.push(`allergies must be a list containing only: ${ALLERGENS.join(', ')}`);
  }

  return { profile, errors };
}

module.exports = { validateProfile };
