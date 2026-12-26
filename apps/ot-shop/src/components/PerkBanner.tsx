import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';
import type { PerkBannerConfig } from '@/remoteConfig/types';
import { colors, spacing } from '@/theme/tokens';

type Props = {
  banners: PerkBannerConfig[];
};

export function PerkBanner({ banners }: Props) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const rotating = banners.length > 1 && !reduceMotion;

  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduceMotion,
    );
    return () => subscription.remove();
  }, []);
  const banner = banners[index] ?? banners[0];

  useEffect(() => {
    if (!rotating || paused) {
      return;
    }
    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length, paused, rotating]);

  if (!banner) {
    return null;
  }

  return (
    <View style={styles.banner}>
      <Link href={banner.href as '/'} asChild>
        <Pressable accessibilityRole="link" style={styles.copy}>
          <Text variant="caption" tone="espresso" style={styles.text}>
            {banner.text}
          </Text>
        </Pressable>
      </Link>
      {rotating ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={paused ? 'Play promo strip' : 'Pause promo strip'}
          onPress={() => setPaused((value) => !value)}
          style={styles.pause}
        >
          <Text variant="caption" tone="copper">
            {paused ? 'Play' : 'Pause'}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: colors.linen,
    paddingHorizontal: spacing.lg,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  copy: {
    flex: 1,
    minHeight: 44,
    justifyContent: 'center',
  },
  text: {
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  pause: {
    minHeight: 44,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
