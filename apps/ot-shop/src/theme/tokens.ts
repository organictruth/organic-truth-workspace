import { Platform } from 'react-native';

export const brand = {
  ivory: '#FAF7F2',
  linen: '#F3EDE4',
  sand: '#E6DDD1',
  espresso: '#29251F',
  copper: '#8A4526',
  roseGold: '#C08A64',
  ivoryMuted: '#F7F1E8',
  espressoSoft: '#5C564E',
  white: '#FFFFFF',
  danger: '#8A2F2F',
  darkSurface: '#3A342C',
  darkMuted: '#C9C0B4',
} as const;

export type ThemeColors = {
  background: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  text: string;
  textMuted: string;
  accent: string;
  accentText: string;
  danger: string;
  decoration: string;
  inverseText: string;
};

export const lightColors: ThemeColors = {
  background: brand.ivory,
  surface: brand.linen,
  surfaceMuted: brand.sand,
  border: brand.sand,
  text: brand.espresso,
  textMuted: brand.espressoSoft,
  accent: brand.copper,
  accentText: brand.ivory,
  danger: brand.danger,
  decoration: brand.roseGold,
  inverseText: brand.ivory,
};

export const darkColors: ThemeColors = {
  background: brand.espresso,
  surface: brand.darkSurface,
  surfaceMuted: brand.darkSurface,
  border: brand.espressoSoft,
  text: brand.sand,
  textMuted: brand.darkMuted,
  accent: brand.roseGold,
  accentText: brand.espresso,
  danger: '#E0A0A0',
  decoration: brand.roseGold,
  inverseText: brand.espresso,
};

/** @deprecated Use theme palettes. Kept for token tests and non-UI constants. */
export const colors = {
  ivory: brand.ivory,
  linen: brand.linen,
  sand: brand.sand,
  espresso: brand.espresso,
  copper: brand.copper,
  roseGold: brand.roseGold,
  ivoryMuted: brand.ivoryMuted,
  espressoSoft: brand.espressoSoft,
  white: brand.white,
  danger: brand.danger,
} as const;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
} as const;

export const radii = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 16,
  pill: 999,
} as const;

export const typeScale = {
  display: { fontSize: 40, lineHeight: 44, letterSpacing: 0.4 },
  title: { fontSize: 32, lineHeight: 36, letterSpacing: 0.2 },
  heading: { fontSize: 24, lineHeight: 28, letterSpacing: 0.2 },
  productTitle: { fontSize: 22, lineHeight: 28, letterSpacing: 0.2 },
  body: { fontSize: 17, lineHeight: 24, letterSpacing: 0.1 },
  bodySmall: { fontSize: 15, lineHeight: 20, letterSpacing: 0.1 },
  caption: { fontSize: 13, lineHeight: 16, letterSpacing: 0.4 },
  price: { fontSize: 17, lineHeight: 22, letterSpacing: 0.1 },
  button: { fontSize: 16, lineHeight: 20, letterSpacing: 0.6 },
} as const;

export const fonts = {
  heading: 'Cormorant_500Medium',
  headingRegular: 'Cormorant_400Regular',
  body: 'InstrumentSans_400Regular',
  bodyMedium: 'InstrumentSans_500Medium',
  bodySemibold: 'InstrumentSans_600SemiBold',
} as const;

export const touchTarget = Platform.OS === 'android' ? 48 : 44;

export const layout = {
  screenPaddingPhone: 20,
  screenPaddingTablet: 32,
  gridGutter: 12,
  maxContentWidth: 720,
  tabBarHeight: 64,
} as const;

export const textContrastPairs = [
  { name: 'espresso on ivory', foreground: brand.espresso, background: brand.ivory },
  { name: 'espresso on linen', foreground: brand.espresso, background: brand.linen },
  { name: 'espresso on sand', foreground: brand.espresso, background: brand.sand },
  { name: 'copper on ivory', foreground: brand.copper, background: brand.ivory },
  { name: 'copper on linen', foreground: brand.copper, background: brand.linen },
  { name: 'copper on sand', foreground: brand.copper, background: brand.sand },
  { name: 'ivory on copper', foreground: brand.ivory, background: brand.copper },
  { name: 'muted on ivory', foreground: brand.espressoSoft, background: brand.ivory },
  { name: 'danger on ivory', foreground: brand.danger, background: brand.ivory },
  { name: 'sand on espresso', foreground: brand.sand, background: brand.espresso },
  { name: 'sand on dark surface', foreground: brand.sand, background: brand.darkSurface },
  {
    name: 'dark muted on espresso',
    foreground: brand.darkMuted,
    background: brand.espresso,
  },
  {
    name: 'rose-gold on espresso',
    foreground: brand.roseGold,
    background: brand.espresso,
  },
] as const;

export const decorativeOnlyPairs = [
  {
    name: 'rose-gold on ivory',
    foreground: brand.roseGold,
    background: brand.ivory,
  },
  {
    name: 'rose-gold on linen',
    foreground: brand.roseGold,
    background: brand.linen,
  },
] as const;
