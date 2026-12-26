import { useEffect, useState } from 'react';
import {
  PixelRatio,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandHeader } from '@/components/BrandHeader';
import { Button } from '@/components/Button';
import { ProductCard } from '@/components/ProductCard';
import { Text } from '@/components/Text';
import { useRemoteConfig } from '@/remoteConfig/RemoteConfigProvider';
import { getStorefrontClient } from '@/storefront/client';
import type { CollectionDetail } from '@/storefront/types';
import { productCardWidth } from '@/layout/productGrid';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';

export default function SeasonalScreen() {
  const seasonal = useRemoteConfig().seasonalTab;
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const cardWidth = productCardWidth(width, PixelRatio.getFontScale());
  const [collection, setCollection] = useState<CollectionDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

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

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: theme.background }]}
      edges={['top']}
      testID="seasonal-screen"
    >
      <BrandHeader title={seasonal.title} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text variant="title">{seasonal.title}</Text>
        <Text variant="body" tone="muted">
          {seasonal.isActive
            ? seasonal.heroTitle || 'Seasonal edit from the current campaign window.'
            : 'No seasonal campaign is active today.'}
        </Text>
        {error ? (
          <View style={styles.grid}>
            <Text variant="body" tone="muted">
              {error}
            </Text>
            <Button label="Retry" onPress={() => setReloadKey((value) => value + 1)} />
          </View>
        ) : null}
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
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
});
