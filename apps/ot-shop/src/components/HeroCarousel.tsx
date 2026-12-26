import { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

import { HeroBanner } from '@/components/HeroBanner';
import { displayText } from '@/remoteConfig/safeText';
import type { HeroBannerConfig } from '@/remoteConfig/types';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';

type Props = {
  slides: HeroBannerConfig[];
  compact?: boolean;
};

export function HeroCarousel({ slides, compact = false }: Props) {
  const { width } = useWindowDimensions();
  const theme = useTheme();
  const [page, setPage] = useState(0);

  if (slides.length === 0) {
    return null;
  }

  if (slides.length === 1) {
    const slide = slides[0];
    return <HeroBanner {...bannerProps(slide, compact)} />;
  }

  function onScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const next = Math.round(event.nativeEvent.contentOffset.x / width);
    if (next !== page && next >= 0 && next < slides.length) {
      setPage(next);
    }
  }

  return (
    <View testID="hero-carousel">
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        {slides.map((slide) => (
          <View key={slide.id} style={{ width }}>
            <HeroBanner {...bannerProps(slide, compact)} />
          </View>
        ))}
      </ScrollView>
      <View style={styles.dots}>
        {slides.map((slide, index) => (
          <View
            key={slide.id}
            style={[
              styles.dot,
              { backgroundColor: index === page ? theme.text : theme.border },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

function bannerProps(slide: HeroBannerConfig, compact: boolean) {
  return {
    kind: slide.kind,
    eyebrow: slide.eyebrow,
    title: displayText(slide.headline) || displayText(slide.title),
    subtitle: slide.subtitle || undefined,
    ctaLabel: slide.ctaLabel,
    ctaHref: slide.productHandle ? `/product/${slide.productHandle}` : slide.ctaHref,
    imageKey: slide.imageKey,
    imageKeyLandscape: slide.imageKeyLandscape,
    imageUrl: slide.imageUrl,
    imageUrlLandscape: slide.imageUrlLandscape,
    alt: slide.alt,
    scrim: slide.scrim,
    scrimLandscape: slide.scrimLandscape,
    titleOffset: slide.titleOffset,
    titleOffsetLandscape: slide.titleOffsetLandscape,
    compact,
  };
}

const styles = StyleSheet.create({
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});
