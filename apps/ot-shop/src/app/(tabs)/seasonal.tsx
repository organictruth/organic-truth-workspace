import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import {
  PixelRatio,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandHeader } from '@/components/BrandHeader';
import { Button } from '@/components/Button';
import { CatalogImage } from '@/components/CatalogImage';
import { HeroScrim } from '@/components/HeroScrim';
import { heroAsset } from '@/heroes/assets';
import { ProductCard } from '@/components/ProductCard';
import { SeasonalSkeleton } from '@/components/Skeleton';
import { Text } from '@/components/Text';
import { useRemoteConfig } from '@/remoteConfig/RemoteConfigProvider';
import { displayText, firstDisplayText } from '@/remoteConfig/safeText';
import { getStorefrontClient } from '@/storefront/client';
import type { CollectionDetail } from '@/storefront/types';
import { productColumnCount } from '@/layout/productGrid';
import { useTabContentInset } from '@/layout/useTabContentInset';
import { useTheme } from '@/theme/ThemeProvider';
import { heroScrimTextColor } from '@/theme/heroScrim';
import { colors, spacing } from '@/theme/tokens';

export default function SeasonalScreen() {
  const seasonal = useRemoteConfig().seasonalTab;
  const theme = useTheme();
  const tabInset = useTabContentInset();
  const { width } = useWindowDimensions();
  const [layoutWidth, setLayoutWidth] = useState(width);
  const columns = productColumnCount(layoutWidth, PixelRatio.getFontScale());
  const cardWidth = columns === 1 ? '100%' : columns === 2 ? '48%' : '31%';
  const [collection, setCollection] = useState<CollectionDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const primary = seasonal.collectionHandle;
    const fallback = seasonal.fallbackCollectionHandle;
    if (!primary && !fallback) {
      return;
    }

    async function loadSeasonalCollection() {
      const client = getStorefrontClient();
      const handles = [primary, fallback].filter(
        (handle, index, all): handle is string =>
          Boolean(handle) && all.indexOf(handle) === index,
      );
      for (const handle of handles) {
        try {
          const data = await client.getCollection(handle);
          if (data && data.products.length > 0) {
            if (!cancelled) {
              setCollection(data);
              setError(null);
            }
            return;
          }
        } catch {
          // Try the bundled fallback handle next.
        }
      }
      if (!cancelled) {
        setCollection(null);
        setError('The seasonal edit is unavailable right now.');
      }
    }

    void loadSeasonalCollection();
    return () => {
      cancelled = true;
    };
  }, [reloadKey, seasonal.collectionHandle, seasonal.fallbackCollectionHandle]);

  const heroUrl =
    (layoutWidth >= 768 ? seasonal.imageUrlLandscape : undefined) ||
    seasonal.imageUrl ||
    seasonal.heroImageUrl;
  const heroImage = heroUrl
    ? { url: heroUrl, altText: seasonal.alt ?? seasonal.heroTitle ?? seasonal.title }
    : (collection?.image ?? collection?.products[0]?.image ?? null);
  const heroTitle = seasonal.isActive
    ? firstDisplayText(
        [seasonal.headline, seasonal.heroTitle, seasonal.title],
        seasonal.title,
      )
    : 'No seasonal campaign is active today.';
  const wide = layoutWidth >= 768;
  const scrim = wide
    ? (seasonal.scrimLandscape ?? seasonal.scrim ?? 'dark')
    : (seasonal.scrim ?? 'dark');
  const localHero = heroAsset(
    wide ? seasonal.imageKeyLandscape || seasonal.imageKey : seasonal.imageKey,
  );
  const heroText = heroScrimTextColor(scrim);
  const heroTone = scrim === 'light' ? 'espresso' : 'ivory';

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: theme.background }]}
      edges={['top']}
      testID="seasonal-screen"
      onLayout={(event) => {
        setLayoutWidth(event.nativeEvent.layout.width);
      }}
    >
      <BrandHeader title={seasonal.title} collapsed={collapsed} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: tabInset }]}
        onScroll={(event: NativeSyntheticEvent<NativeScrollEvent>) => {
          setCollapsed(event.nativeEvent.contentOffset.y > 48);
        }}
        scrollEventThrottle={16}
      >
        <View style={styles.hero}>
          {localHero && !heroUrl ? (
            <Image
              source={localHero}
              style={styles.heroImage}
              contentFit="cover"
              accessibilityLabel={displayText(seasonal.alt) || heroTitle}
            />
          ) : (
            <CatalogImage image={heroImage} style={styles.heroImage} />
          )}
          <HeroScrim tone={scrim} />
          <View style={styles.heroCopy}>
            <Text
              variant="caption"
              tone={heroTone}
              style={[styles.eyebrow, { color: heroText }]}
            >
              {seasonal.title}
            </Text>
            <Text variant="title" tone={heroTone} heading style={{ color: heroText }}>
              {heroTitle}
            </Text>
          </View>
        </View>
        {error ? (
          <View style={styles.grid}>
            <Text variant="body" tone="muted">
              {error}
            </Text>
            <Button label="Retry" onPress={() => setReloadKey((value) => value + 1)} />
          </View>
        ) : null}
        {!collection && !error ? <SeasonalSkeleton /> : null}
        <View style={styles.grid}>
          {(seasonal.collectionHandle ? collection?.products : [])?.map((product) => (
            <ProductCard key={product.id} product={product} width={cardWidth} />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flex: 1 },
  content: {
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
    gap: spacing.lg,
  },
  hero: {
    minHeight: 280,
    justifyContent: 'flex-end',
    backgroundColor: colors.linen,
  },
  heroImage: {
    width: '100%',
    height: 280,
  },
  heroCopy: {
    padding: spacing.lg,
    gap: spacing.xs,
  },
  eyebrow: {
    textTransform: 'uppercase',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
});
