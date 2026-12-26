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
import { ProductCard } from '@/components/ProductCard';
import { SeasonalSkeleton } from '@/components/Skeleton';
import { Text } from '@/components/Text';
import { useRemoteConfig } from '@/remoteConfig/RemoteConfigProvider';
import { getStorefrontClient } from '@/storefront/client';
import type { CollectionDetail } from '@/storefront/types';
import { productColumnCount } from '@/layout/productGrid';
import { useTheme } from '@/theme/ThemeProvider';
import { colors, spacing } from '@/theme/tokens';

export default function SeasonalScreen() {
  const seasonal = useRemoteConfig().seasonalTab;
  const theme = useTheme();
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

  const heroImage = seasonal.heroImageUrl
    ? { url: seasonal.heroImageUrl, altText: seasonal.heroTitle ?? seasonal.title }
    : (collection?.image ?? collection?.products[0]?.image ?? null);
  const heroTitle = seasonal.isActive
    ? seasonal.heroTitle || seasonal.title
    : 'No seasonal campaign is active today.';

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
        contentContainerStyle={styles.content}
        onScroll={(event: NativeSyntheticEvent<NativeScrollEvent>) => {
          setCollapsed(event.nativeEvent.contentOffset.y > 48);
        }}
        scrollEventThrottle={16}
      >
        <View style={styles.hero}>
          <CatalogImage image={heroImage} style={styles.heroImage} />
          <View style={styles.heroScrim} />
          <View style={styles.heroCopy}>
            <Text variant="caption" tone="ivory" style={styles.eyebrow}>
              {seasonal.title}
            </Text>
            <Text variant="title" tone="ivory" heading>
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
  content: {
    paddingBottom: spacing.xxl,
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
  heroScrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(41, 37, 31, 0.32)',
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
