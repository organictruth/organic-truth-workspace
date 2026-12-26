import { useEffect, useRef } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type ScrollViewInstance,
} from 'react-native';

import { Text } from '@/components/Text';
import { useTheme } from '@/theme/ThemeProvider';
import { colors, radii, spacing } from '@/theme/tokens';

type Option<T extends string> = {
  id: T;
  label: string;
};

type Props<T extends string> = {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  testID?: string;
};

export function SortChips<T extends string>({
  options,
  value,
  onChange,
  testID,
}: Props<T>) {
  const theme = useTheme();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const chipX = useRef<Record<string, number>>({});

  useEffect(() => {
    const x = chipX.current[value];
    if (x == null) {
      return;
    }
    scrollRef.current?.scrollTo({ x: Math.max(x - spacing.lg, 0), animated: true });
  }, [value]);

  return (
    <View style={styles.wrap}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator
        contentContainerStyle={styles.row}
        testID={testID}
        accessibilityHint="Scroll sideways for more sort options"
      >
        {options.map((option) => {
          const selected = option.id === value;
          return (
            <Pressable
              key={option.id}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`Sort by ${option.label}`}
              testID={`sort-chip-${option.id}`}
              onLayout={(event: LayoutChangeEvent) => {
                chipX.current[option.id] = event.nativeEvent.layout.x;
              }}
              onPress={() => onChange(option.id)}
              style={[styles.chip, selected && styles.selected]}
            >
              <Text variant="bodySmall" tone={selected ? 'ivory' : 'espresso'}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
      <View pointerEvents="none" style={styles.fade}>
        <View
          style={[styles.fadeStep, { backgroundColor: theme.background, opacity: 0 }]}
        />
        <View
          style={[styles.fadeStep, { backgroundColor: theme.background, opacity: 0.35 }]}
        />
        <View
          style={[styles.fadeStep, { backgroundColor: theme.background, opacity: 0.8 }]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'relative',
  },
  row: {
    gap: spacing.xs,
    paddingVertical: spacing.xs,
    paddingRight: spacing.xxl,
  },
  chip: {
    minHeight: 44,
    paddingHorizontal: spacing.xs,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.sand,
    justifyContent: 'center',
    backgroundColor: colors.linen,
  },
  selected: {
    backgroundColor: colors.copper,
    borderColor: colors.copper,
  },
  fade: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    width: spacing.xl,
    flexDirection: 'row',
  },
  fadeStep: {
    flex: 1,
  },
});
