import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandHeader } from '@/components/BrandHeader';
import { ProductCard } from '@/components/ProductCard';
import { Text } from '@/components/Text';
import { useRemoteConfig } from '@/remoteConfig/RemoteConfigProvider';
import { getStorefrontClient } from '@/storefront/client';
import type { CollectionDetail } from '@/storefront/types';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';

export default function SeasonalScreen() {
  const seasonal = useRemoteConfig().seasonalTab;
  const theme = useTheme();
  const [collection, setCollection] = useState<CollectionDetail | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!seasonal.collectionHandle) {
      return;
    }
    getStorefrontClient()
      .getCollection(seasonal.collectionHandle)
      .then((data) => {
        if (!cancelled) {
          setCollection(data);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [seasonal.collectionHandle]);

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: theme.background }]}
      edges={['top']}
    >
      <BrandHeader title={seasonal.title} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text variant="title">{seasonal.title}</Text>
        <Text variant="body" tone="muted">
          {seasonal.isActive
            ? seasonal.heroTitle || 'Seasonal edit from the current campaign window.'
            : 'No seasonal campaign is active today.'}
        </Text>
        <View style={styles.grid}>
          {(seasonal.collectionHandle ? collection?.products : [])?.map((product) => (
            <ProductCard key={product.id} product={product} width={156} />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
});
