import { Image } from 'expo-image';
import { useCallback, useEffect, useState } from 'react';
import {
  PixelRatio,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { readCachedShopHome, writeCachedShopHome } from '@/catalog/catalogCache';
import { writeHeroUrl } from '@/catalog/heroCache';
import { shopifyImageWidth } from '@/catalog/shopifyImage';
import { BrandHeader } from '@/components/BrandHeader';
import { OfflineBanner } from '@/components/OfflineBanner';
import { Button } from '@/components/Button';
import { CategoryTiles } from '@/components/CategoryTiles';
import { CollectionRail } from '@/components/CollectionRail';
import { HeroBanner } from '@/components/HeroBanner';
import { PerkBanner } from '@/components/PerkBanner';
import { ProductGrid } from '@/components/ProductGrid';
import { SearchField } from '@/components/SearchField';
import { ShopSkeleton } from '@/components/Skeleton';
import { Text } from '@/components/Text';
import { isMockCatalogMode } from '@/config/env';
import { shopperMessage } from '@/errors/shopperMessage';
import { useRemoteConfig } from '@/remoteConfig/RemoteConfigProvider';
import { getStorefrontClient } from '@/storefront/client';
import type { ShopHome } from '@/storefront/types';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';

export default function ShopScreen() {
  const remote = useRemoteConfig();
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const heroPixelWidth = Math.round(width * PixelRatio.get());
  const [home, setHome] = useState<ShopHome | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const loadHome = useCallback(() => {
    getStorefrontClient()
      .getShopHome()
      .then((data) => {
        setHome(data);
        setError(null);
        void writeCachedShopHome(data);
        const heroUrl =
          remote.hero?.imageUrl ||
          data.collections[0]?.image?.url ||
          data.newArrivals[0]?.image?.url;
        if (heroUrl) {
          const sized = shopifyImageWidth(heroUrl, heroPixelWidth);
          void writeHeroUrl(sized);
          void Image.prefetch(sized, 'memory-disk');
        }
        const urls = [
          ...data.collections.map((collection) => collection.image?.url),
          ...data.newArrivals.map((product) => product.image?.url),
        ].filter((url): url is string => Boolean(url));
        void Image.prefetch(urls, 'memory-disk');
      })
      .catch((err: unknown) => {
        void readCachedShopHome().then((cached) => {
          if (cached) {
            setHome(cached);
            setError(null);
            return;
          }
          setError(shopperMessage(err, 'Unable to load the shop'));
        });
      });
  }, [heroPixelWidth, remote.hero?.imageUrl]);

  useEffect(() => {
    void readCachedShopHome().then((cached) => {
      if (cached) {
        setHome((current) => current ?? cached);
      }
    });
  }, []);

  useEffect(() => {
    loadHome();
  }, [loadHome, reloadKey]);

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: theme.background }]}
      edges={['top']}
      testID="shop-screen"
    >
      <BrandHeader />
      <OfflineBanner />
      <View style={styles.search}>
        <SearchField />
      </View>
      {remote.perks.length > 0 ? <PerkBanner banners={remote.perks} /> : null}
      <ScrollView contentContainerStyle={styles.content}>
        {remote.hero ? (
          <HeroBanner
            kind={remote.hero.kind}
            eyebrow={remote.hero.eyebrow}
            title={remote.hero.headline || remote.hero.title}
            subtitle={remote.hero.subtitle}
            ctaLabel={remote.hero.ctaLabel}
            ctaHref={
              remote.hero.productHandle
                ? `/product/${remote.hero.productHandle}`
                : remote.hero.ctaHref
            }
            imageKey={remote.hero.imageKey}
            imageUrl={remote.hero.imageUrl}
            imageUrlLandscape={remote.hero.imageUrlLandscape}
            alt={remote.hero.alt}
            scrim={remote.hero.scrim}
            fallbackImage={
              home?.collections[0]?.image ?? home?.newArrivals[0]?.image ?? null
            }
            compact={remote.document?.experiments.shopHero === 'compact'}
          />
        ) : null}

        {isMockCatalogMode() ? (
          <Text variant="caption" tone="muted" style={styles.mode}>
            Mock catalog · example products
          </Text>
        ) : null}

        {error ? (
          <View style={styles.error}>
            <Text variant="body" tone="muted">
              The shop could not load. Try again.
            </Text>
            <Button
              label="Retry"
              testID="shop-retry"
              onPress={() => setReloadKey((value) => value + 1)}
            />
          </View>
        ) : null}

        {!home && !error ? <ShopSkeleton /> : null}

        {home ? <CategoryTiles collections={home.collections} /> : null}

        {home?.collections.map((collection) => (
          <CollectionRail key={collection.id} collection={collection} />
        ))}

        {home && home.newArrivals.length > 0 ? (
          <View style={styles.arrivals} testID="new-arrivals">
            <Text
              variant="heading"
              testID="new-arrivals-heading"
              accessibilityRole="header"
              accessibilityLabel="New arrivals"
              style={styles.arrivalsHeading}
            >
              New arrivals
            </Text>
            <ProductGrid products={home.newArrivals} />
          </View>
        ) : null}

        {home && home.newArrivals.length === 0 && home.collections.length === 0 ? (
          <Text variant="body" tone="muted" style={styles.mode}>
            No pieces are available right now.
          </Text>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  search: {
    paddingBottom: spacing.sm,
  },
  content: {
    paddingBottom: spacing.xxxl,
    gap: spacing.xxl,
  },
  mode: {
    paddingHorizontal: spacing.lg,
    textTransform: 'uppercase',
  },
  error: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  arrivals: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  arrivalsHeading: {
    minHeight: 28,
  },
});
