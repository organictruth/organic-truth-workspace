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
import { HeroScrim } from '@/components/HeroScrim';
import { Text } from '@/components/Text';
import { heroAsset } from '@/heroes/assets';
import { mockImageByKey, mockImages } from '@/storefront/mockImages';
import { displayText } from '@/remoteConfig/safeText';
import { heroScrimTextColor, type HeroScrimTone } from '@/theme/heroScrim';
import { colors, spacing } from '@/theme/tokens';

type Props = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  ctaLabel?: string;
  ctaHref?: string;
  imageKey?: string;
  imageKeyLandscape?: string;
  imageUrl?: string;
  imageUrlLandscape?: string;
  alt?: string;
  scrim?: HeroScrimTone;
  scrimLandscape?: HeroScrimTone;
  titleOffset?: number;
  titleOffsetLandscape?: number;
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
  imageKeyLandscape,
  imageUrl,
  imageUrlLandscape,
  alt,
  scrim = 'dark',
  scrimLandscape,
  titleOffset = 0,
  titleOffsetLandscape = 0,
  fallbackImage,
  compact = false,
  kind = 'editorial',
}: Props) {
  const { width } = useWindowDimensions();
  const pixelWidth = Math.round(width * PixelRatio.get());
  const resolvedEyebrow =
    displayText(eyebrow) ||
    (kind === 'early-access'
      ? 'App early access'
      : kind === 'preview'
        ? 'App preview'
        : undefined);
  const resolvedTitle = displayText(title);
  const resolvedSubtitle = displayText(subtitle);
  const resolvedCta = displayText(ctaLabel);
  const wide = width >= 768;
  const resolvedScrim = wide ? (scrimLandscape ?? scrim) : scrim;
  const localKey = wide ? imageKeyLandscape || imageKey : imageKey;
  const local =
    heroAsset(localKey) ?? (imageKey ? mockImageByKey[imageKey] : mockImages.hero);
  const remoteUrl =
    (wide ? imageUrlLandscape : undefined) || imageUrl || fallbackImage?.url;
  const sizedUrl = remoteUrl ? shopifyImageWidth(remoteUrl, pixelWidth) : undefined;
  const source = useMemo(() => (sizedUrl ? { uri: sizedUrl } : local), [local, sizedUrl]);
  const textColor = heroScrimTextColor(resolvedScrim);
  const textTone = resolvedScrim === 'light' ? 'espresso' : 'ivory';
  const copyOffset = wide ? titleOffsetLandscape : titleOffset;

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
        accessibilityLabel={displayText(alt) || resolvedTitle || 'Hero image'}
        testID="hero-image"
      />
      <HeroScrim tone={resolvedScrim} />
      <View
        style={[
          styles.copy,
          copyOffset ? { paddingBottom: spacing.lg + copyOffset } : null,
        ]}
      >
        {resolvedEyebrow ? (
          <Text
            variant="caption"
            tone={textTone}
            style={[styles.eyebrow, { color: textColor }]}
          >
            {resolvedEyebrow}
          </Text>
        ) : null}
        {resolvedTitle ? (
          <Text
            variant={compact ? 'title' : 'display'}
            tone={textTone}
            heading
            style={{ color: textColor }}
          >
            {resolvedTitle}
          </Text>
        ) : null}
        {resolvedSubtitle ? (
          <Text variant="body" tone={textTone} style={{ color: textColor }}>
            {resolvedSubtitle}
          </Text>
        ) : null}
        {resolvedCta ? (
          <Link href={ctaHref as '/'} asChild>
            <Pressable
              accessibilityRole="link"
              style={StyleSheet.flatten([styles.cta, { borderBottomColor: textColor }])}
            >
              <Text variant="button" tone={textTone} style={{ color: textColor }}>
                {resolvedCta}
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
  },
});
