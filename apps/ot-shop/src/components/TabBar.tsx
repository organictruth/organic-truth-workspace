import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/Text';
import { useTheme } from '@/theme/ThemeProvider';
import { brand, radii, spacing, touchTarget } from '@/theme/tokens';

export type TabBarItem = {
  key: string;
  label: string;
  focused: boolean;
  onPress: () => void;
  badge?: number;
  testID?: string;
};

type Props = {
  items: TabBarItem[];
  placement?: 'bottom' | 'top';
};

export function TabBar({ items, placement = 'bottom' }: Props) {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const isTop = placement === 'top';

  return (
    <View
      style={[
        styles.wrap,
        isTop ? styles.wrapTop : styles.wrapBottom,
        {
          backgroundColor: theme.background,
          borderColor: theme.border,
          paddingBottom: isTop ? spacing.sm : Math.max(insets.bottom, spacing.sm),
          paddingTop: isTop ? Math.max(insets.top, spacing.sm) : spacing.sm,
        },
      ]}
    >
      <View
        style={[
          styles.track,
          isTop ? styles.trackTop : styles.trackBottom,
          { backgroundColor: theme.surface },
        ]}
      >
        {items.map((item) => (
          <Pressable
            key={item.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: item.focused }}
            accessibilityLabel={item.label}
            testID={item.testID}
            onPress={item.onPress}
            style={[styles.item, item.focused ? { backgroundColor: brand.copper } : null]}
          >
            <Text
              variant="caption"
              tone={item.focused ? 'ivory' : 'muted'}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
              style={styles.label}
            >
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
    paddingHorizontal: spacing.md,
  },
  wrapBottom: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  wrapTop: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  track: {
    flexDirection: 'row',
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
    minHeight: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    paddingHorizontal: spacing.xxs,
  },
  label: {
    textAlign: 'center',
    width: '100%',
  },
});
