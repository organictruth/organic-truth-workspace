import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import { Text } from '@/components/Text';
import { colors, radii, spacing, touchTarget } from '@/theme/tokens';

type Props = PressableProps & {
  label: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  testID?: string;
};

export function Button({ label, variant = 'primary', disabled, ...rest }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      {...rest}
      style={({ pressed }) => [
        styles.base,
        variantStyles[variant],
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Text
        variant="button"
        tone={variant === 'primary' ? 'ivory' : 'espresso'}
        style={styles.label}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const variantStyles = StyleSheet.create({
  primary: {
    backgroundColor: colors.copper,
    borderColor: colors.copper,
  },
  secondary: {
    backgroundColor: colors.linen,
    borderColor: colors.sand,
  },
  ghost: {
    backgroundColor: 'transparent',
    borderColor: colors.sand,
  },
});

const styles = StyleSheet.create({
  base: {
    minHeight: touchTarget,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    textTransform: 'uppercase',
  },
  pressed: {
    opacity: 0.86,
  },
  disabled: {
    opacity: 0.45,
  },
});
