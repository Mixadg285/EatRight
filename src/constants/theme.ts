import { Platform } from 'react-native';

export const COLORS = {
  emerald: '#10B981',
  emeraldDeep: '#047857',
  emeraldLight: '#ECFDF5',
  bg: '#F4F7F6',
  card: '#FFFFFF',
  textMain: '#111827',
  textMuted: '#6B7280',
  border: '#E5E7EB',
  pillBg: '#F3F4F6',
  white: '#FFFFFF',
  danger: '#EF4444',
  dangerLight: '#FEF2F2',
};

/** The sign-in screen uses a slightly cooler palette. */
export const AUTH_COLORS = {
  primary: '#0F766E',
  accent: '#10B981',
  accentLight: '#D1FAE5',
  bgSheet: '#F8FAFC',
  textDark: '#0F172A',
  textMuted: '#64748B',
  border: '#E2E8F0',
  white: '#FFFFFF',
};

export const MACRO_COLORS = {
  protein: '#2563EB',
  carbs: '#EA580C',
  fats: '#C084FC',
};

const isIOS = Platform.OS === 'ios';

export const FONTS = {
  black: isIOS ? 'System' : 'sans-serif-layout',
  bold: isIOS ? 'System' : 'sans-serif-medium',
  medium: isIOS ? 'System' : 'sans-serif',
  regular: isIOS ? 'System' : 'sans-serif',
};
