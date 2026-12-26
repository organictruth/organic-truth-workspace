import { useEffect, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';

import { Text } from '@/components/Text';
import { shouldShowSortHint } from '@/layout/sortHint';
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
  const [viewportWidth, setViewportWidth] = useState(0);
  const [contentWidth, setContentWidth] = useState(0);
  const [offsetX, setOffsetX] = useState(0);
  const [insetLeft, setInsetLeft] = useState(0);
  const [insetRight, setInsetRight] = useState(0);
  const showHint = shouldShowSortHint({
    contentWidth,
    viewportWidth,
    offsetX,
    contentInsetLeft: insetLeft,
    contentInsetRight: insetRight,
  });

  useEffect(() => {
    const x = chipX.current[value];
    if (x == null) {
      return;
    }
    scrollRef.current?.scrollTo({ x: Math.max(x - spacing.lg, 0), animated: true });
  }, [value]);

  function applyScrollMetrics(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const { contentOffset, contentSize, layoutMeasurement, contentInset } =
      event.nativeEvent;
    setOffsetX(contentOffset.x);
    if (contentSize.width > 0) {
      setContentWidth(contentSize.width);
    }
    if (layoutMeasurement.width > 0) {
      setViewportWidth(layoutMeasurement.width);
    }
    setInsetLeft(contentInset?.left ?? 0);
    setInsetRight(contentInset?.right ?? 0);
  }

  return (
    <View style={styles.wrap}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator
        contentContainerStyle={styles.row}
        testID={testID}
        accessibilityHint="Scroll sideways for more sort options"
        onLayout={(event: LayoutChangeEvent) => {
          setViewportWidth(event.nativeEvent.layout.width);
        }}
        onContentSizeChange={(width) => {
          setContentWidth(width);
        }}
        onScroll={applyScrollMetrics}
        onScrollEndDrag={applyScrollMetrics}
        onMomentumScrollEnd={applyScrollMetrics}
        scrollEventThrottle={16}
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
              <Text
                variant="bodySmall"
                tone={selected ? 'ivory' : 'espresso'}
                style={styles.chipLabel}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
      {showHint ? (
        <View
          pointerEvents="none"
          style={styles.hint}
          testID="sort-scroll-hint"
          accessibilityElementsHidden
        >
          <View style={styles.fade}>
            <View
              style={[styles.fadeStep, { backgroundColor: theme.background, opacity: 0 }]}
            />
            <View
              style={[
                styles.fadeStep,
                { backgroundColor: theme.background, opacity: 0.45 },
              ]}
            />
            <View
              style={[
                styles.fadeStep,
                { backgroundColor: theme.background, opacity: 0.9 },
              ]}
            />
          </View>
          <Text variant="caption" tone="muted" style={styles.chevron}>
            ›
          </Text>
        </View>
      ) : null}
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
    paddingHorizontal: spacing.sm,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.sand,
    justifyContent: 'center',
    backgroundColor: colors.linen,
    flexGrow: 0,
    flexShrink: 0,
    alignSelf: 'center',
  },
  chipLabel: {
    flexShrink: 0,
  },
  selected: {
    backgroundColor: colors.copper,
    borderColor: colors.copper,
  },
  hint: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    width: spacing.xxl,
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  fade: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    flexDirection: 'row',
  },
  fadeStep: {
    flex: 1,
  },
  chevron: {
    paddingRight: spacing.xxs,
  },
});
