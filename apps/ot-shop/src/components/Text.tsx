import { Text as RNText, type TextProps as RNTextProps, StyleSheet } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';
import { fonts, typeScale } from '@/theme/tokens';

type Variant = keyof typeof typeScale;

type Props = RNTextProps & {
  variant?: Variant;
  tone?: 'espresso' | 'muted' | 'copper' | 'ivory';
  heading?: boolean;
};

const headingVariants = new Set<Variant>(['display', 'title', 'heading', 'productTitle']);

export function Text({
  variant = 'body',
  tone = 'espresso',
  heading = false,
  style,
  ...rest
}: Props) {
  const theme = useTheme();
  const toneColor = {
    espresso: theme.text,
    muted: theme.textMuted,
    copper: theme.accent,
    ivory: theme.inverseText,
  }[tone];
  const displayCap = variant === 'display' || variant === 'title' ? 1.4 : 2;

  return (
    <RNText
      allowFontScaling
      maxFontSizeMultiplier={displayCap}
      style={[
        styles.base,
        typeScale[variant],
        heading || headingVariants.has(variant) ? styles.heading : styles.body,
        variant === 'price' || variant === 'button' ? styles.medium : null,
        { color: toneColor },
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  base: {},
  heading: {
    fontFamily: fonts.heading,
  },
  body: {
    fontFamily: fonts.body,
  },
  medium: {
    fontFamily: fonts.bodyMedium,
  },
});
