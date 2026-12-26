import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { memo, useEffect, useMemo } from 'react';
import {
  PixelRatio,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';

import { shopifyImageWidth } from '@/catalog/shopifyImage';
import { Text } from '@/components/Text';
import { mockImageByKey, mockImages } from '@/storefront/mockImages';
import { colors, spacing } from '@/theme/tokens';

type Props = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  ctaLabel?: string;
  ctaHref?: string;
  imageKey?: string;
  imageUrl?: string;
  fallbackImage?: { url: string; altText: string | null } | null;
  compact?: boolean;
  kind?: 'editorial' | 'early-access' | 'preview';
};

export const HeroBanner = memo(function HeroBanner({
  eyebrow,
  title,
  subtitle,
  ctaLabel,
  ctaHref = '/',
  imageKey,
  imageUrl,
  fallbackImage,
  compact = false,
  kind = 'editorial',
}: Props) {
  const { width } = useWindowDimensions();
  const pixelWidth = Math.round(width * PixelRatio.get());
  const resolvedEyebrow =
    eyebrow ||
    (kind === 'early-access'
      ? 'App early access'
      : kind === 'preview'
        ? 'App preview'
        : undefined);
  const local = imageKey ? mockImageByKey[imageKey] : mockImages.hero;
  const remoteUrl = imageUrl || fallbackImage?.url;
  const sizedUrl = remoteUrl ? shopifyImageWidth(remoteUrl, pixelWidth) : undefined;
  const source = useMemo(() => (sizedUrl ? { uri: sizedUrl } : local), [local, sizedUrl]);

  useEffect(() => {
    if (!sizedUrl) {
      return;
    }
    void Image.prefetch(sizedUrl, 'memory-disk');
  }, [sizedUrl]);

  return (
    <View style={[styles.hero, compact && styles.compact]}>
      <Image
        source={source}
        placeholder={local}
        placeholderContentFit="cover"
        style={styles.image}
        contentFit="cover"
        cachePolicy="memory-disk"
        recyclingKey={sizedUrl || imageKey || 'hero'}
        transition={0}
        testID="hero-image"
      />
      <View style={styles.scrim} />
      <View style={styles.copy}>
        {resolvedEyebrow ? (
          <Text variant="caption" tone="ivory" style={styles.eyebrow}>
            {resolvedEyebrow}
          </Text>
        ) : null}
        <Text variant={compact ? 'title' : 'display'} tone="ivory" heading>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="body" tone="ivory">
            {subtitle}
          </Text>
        ) : null}
        {ctaLabel ? (
          <Link href={ctaHref as '/'} asChild>
            <Pressable accessibilityRole="link" style={styles.cta}>
              <Text variant="button" tone="ivory">
                {ctaLabel}
              </Text>
            </Pressable>
          </Link>
        ) : null}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  hero: {
    minHeight: 520,
    justifyContent: 'flex-end',
    backgroundColor: colors.linen,
  },
  compact: {
    minHeight: 360,
  },
  image: {
    ...StyleSheet.absoluteFill,
  },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(41, 37, 31, 0.28)',
  },
  copy: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  eyebrow: {
    textTransform: 'uppercase',
  },
  cta: {
    alignSelf: 'flex-start',
    minHeight: 44,
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.ivory,
  },
});
