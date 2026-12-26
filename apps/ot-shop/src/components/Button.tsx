import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import { Text } from '@/components/Text';
import { useTheme } from '@/theme/ThemeProvider';
import { brand, radii, spacing, touchTarget } from '@/theme/tokens';
import { useReduceMotion } from '@/theme/useReduceMotion';

type Props = PressableProps & {
  label: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  testID?: string;
};

export function Button({
  label,
  variant = 'primary',
  disabled,
  onPress,
  ...rest
}: Props) {
  const theme = useTheme();
  const reduceMotion = useReduceMotion();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      {...rest}
      onPress={(event) => {
        if (variant === 'primary' && !disabled) {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
        onPress?.(event);
      }}
      style={({ pressed }) => [
        styles.base,
        variant === 'primary'
          ? { backgroundColor: brand.copper, borderColor: brand.copper }
          : variant === 'secondary'
            ? { backgroundColor: theme.surface, borderColor: theme.border }
            : { backgroundColor: 'transparent', borderColor: theme.border },
        pressed && !reduceMotion ? styles.pressed : null,
        pressed ? styles.pressedOpacity : null,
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
    transform: [{ scale: 0.98 }],
  },
  pressedOpacity: {
    opacity: 0.86,
  },
  disabled: {
    opacity: 0.45,
  },
});
