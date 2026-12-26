import { Pressable, StyleSheet, View, type PressableProps } from 'react-native';

import { Icon, type IconName } from '@/components/Icon';
import { Text } from '@/components/Text';
import { useTheme } from '@/theme/ThemeProvider';
import { brand, touchTarget } from '@/theme/tokens';
import { useReduceMotion } from '@/theme/useReduceMotion';

type Props = Omit<PressableProps, 'children'> & {
  name: IconName;
  label: string;
  filled?: boolean;
  badge?: number;
  color?: string;
  backed?: boolean;
};

export function IconButton({
  name,
  label,
  filled = false,
  badge,
  color,
  backed = false,
  disabled,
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
      style={({ pressed }) => [
        styles.button,
        backed ? styles.backed : null,
        pressed && !reduceMotion ? styles.pressed : null,
        disabled ? styles.disabled : null,
      ]}
    >
      <Icon
        name={name}
        filled={filled}
        color={color ?? (backed ? brand.espresso : theme.text)}
      />
      {badge && badge > 0 ? (
        <View style={[styles.badge, { backgroundColor: brand.copper }]}>
          <Text variant="caption" tone="ivory" style={styles.badgeLabel}>
            {badge > 9 ? '9+' : String(badge)}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: touchTarget,
    minWidth: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backed: {
    borderRadius: touchTarget / 2,
    backgroundColor: 'rgba(250, 247, 242, 0.82)',
  },
  pressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.86,
  },
  disabled: {
    opacity: 0.45,
  },
  badge: {
    position: 'absolute',
    top: 6,
    right: 4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeLabel: {
    fontSize: 10,
    lineHeight: 12,
  },
});
