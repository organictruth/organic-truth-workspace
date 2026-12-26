export const colors = {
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
  title: { fontSize: 28, lineHeight: 34, letterSpacing: 0.2 },
  heading: { fontSize: 22, lineHeight: 28, letterSpacing: 0.2 },
  body: { fontSize: 16, lineHeight: 24, letterSpacing: 0.1 },
  bodySmall: { fontSize: 14, lineHeight: 20, letterSpacing: 0.1 },
  caption: { fontSize: 12, lineHeight: 16, letterSpacing: 0.6 },
  button: { fontSize: 15, lineHeight: 20, letterSpacing: 0.8 },
} as const;

export const fonts = {
  heading: 'Cormorant_500Medium',
  headingRegular: 'Cormorant_400Regular',
  body: 'InstrumentSans_400Regular',
  bodyMedium: 'InstrumentSans_500Medium',
  bodySemibold: 'InstrumentSans_600SemiBold',
} as const;

export const touchTarget = 44;

export const layout = {
  screenPadding: spacing.lg,
  maxContentWidth: 720,
  tabBarHeight: 64,
} as const;
