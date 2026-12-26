import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';

type Props = {
  height?: number;
  width?: number | `${number}%`;
};

export function Skeleton({ height = 16, width = '100%' }: Props) {
  const theme = useTheme();
  const [opacity] = useState(() => new Animated.Value(0.55));

  useEffect(() => {
    let loop: Animated.CompositeAnimation | null = null;
    void AccessibilityInfo.isReduceMotionEnabled().then((reduceMotion) => {
      if (reduceMotion) {
        return;
      }
      loop = Animated.loop(
        Animated.sequence([
          Animated.timing(opacity, {
            toValue: 1,
            duration: 700,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0.55,
            duration: 700,
            useNativeDriver: true,
          }),
        ]),
      );
      loop.start();
    });
    return () => {
      loop?.stop();
    };
  }, [opacity]);

  return (
    <Animated.View
      accessibilityLabel="Loading"
      style={[
        styles.block,
        { height, width, opacity, backgroundColor: theme.surfaceMuted },
      ]}
    />
  );
}

export function ShopSkeleton() {
  return (
    <View style={styles.shop} accessibilityLabel="Loading shop">
      <Skeleton height={280} />
      <Skeleton height={22} width="50%" />
      <View style={styles.row}>
        <Skeleton height={180} width="48%" />
        <Skeleton height={180} width="48%" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  block: {},
  shop: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
