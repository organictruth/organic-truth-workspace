import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/Text';
import { colors, radii, spacing } from '@/theme/tokens';

export type TabBarItem = {
  key: string;
  label: string;
  focused: boolean;
  onPress: () => void;
  badge?: number;
};

type Props = {
  items: TabBarItem[];
  placement?: 'bottom' | 'top';
};

export function TabBar({ items, placement = 'bottom' }: Props) {
  const insets = useSafeAreaInsets();
  const isTop = placement === 'top';

  return (
    <View
      style={[
        styles.wrap,
        isTop ? styles.wrapTop : styles.wrapBottom,
        {
          paddingBottom: isTop ? spacing.sm : Math.max(insets.bottom, spacing.sm),
          paddingTop: isTop ? Math.max(insets.top, spacing.sm) : spacing.sm,
        },
      ]}
    >
      <View style={[styles.track, isTop ? styles.trackTop : styles.trackBottom]}>
        {items.map((item) => (
          <Pressable
            key={item.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: item.focused }}
            accessibilityLabel={item.label}
            onPress={item.onPress}
            style={[styles.item, item.focused && styles.itemFocused]}
          >
            <Text variant="caption" tone={item.focused ? 'ivory' : 'muted'}>
              {item.label}
              {item.badge ? ` ${item.badge}` : ''}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.ivory,
    paddingHorizontal: spacing.md,
  },
  wrapBottom: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.sand,
  },
  wrapTop: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.sand,
  },
  track: {
    flexDirection: 'row',
    backgroundColor: colors.linen,
    borderRadius: radii.pill,
    padding: spacing.xxs,
  },
  trackBottom: {
    minHeight: 52,
  },
  trackTop: {
    alignSelf: 'center',
    minWidth: 520,
    maxWidth: 720,
    width: '100%',
  },
  item: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    paddingHorizontal: spacing.xs,
  },
  itemFocused: {
    backgroundColor: colors.copper,
  },
});
