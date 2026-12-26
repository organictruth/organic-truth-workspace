import { Text as RNText, type TextProps as RNTextProps, StyleSheet } from 'react-native';

import { colors, fonts, typeScale } from '@/theme/tokens';

type Variant = keyof typeof typeScale;

type Props = RNTextProps & {
  variant?: Variant;
  tone?: 'espresso' | 'muted' | 'copper' | 'ivory';
  heading?: boolean;
};

export function Text({
  variant = 'body',
  tone = 'espresso',
  heading = false,
  style,
  ...rest
}: Props) {
  return (
    <RNText
      allowFontScaling
      maxFontSizeMultiplier={2}
      style={[
        styles.base,
        typeScale[variant],
        heading || variant === 'display' || variant === 'title' || variant === 'heading'
          ? styles.heading
          : styles.body,
        toneStyles[tone],
        style,
      ]}
      {...rest}
    />
  );
}

const toneStyles = StyleSheet.create({
  espresso: { color: colors.espresso },
  muted: { color: colors.espressoSoft },
  copper: { color: colors.copper },
  ivory: { color: colors.ivory },
});

const styles = StyleSheet.create({
  base: {
    color: colors.espresso,
  },
  heading: {
    fontFamily: fonts.heading,
  },
  body: {
    fontFamily: fonts.body,
  },
});
