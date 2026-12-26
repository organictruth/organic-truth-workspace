import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import { Text } from '@/components/Text';
import { useTheme } from '@/theme/ThemeProvider';
import { brand, radii, spacing, touchTarget } from '@/theme/tokens';

type Props = PressableProps & {
  label: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  testID?: string;
};

export function Button({ label, variant = 'primary', disabled, ...rest }: Props) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      {...rest}
      style={({ pressed }) => [
        styles.base,
        variant === 'primary'
          ? { backgroundColor: brand.copper, borderColor: brand.copper }
          : variant === 'secondary'
            ? { backgroundColor: theme.surface, borderColor: theme.border }
            : { backgroundColor: 'transparent', borderColor: theme.border },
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
