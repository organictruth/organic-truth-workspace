import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { ProductCard } from '@/components/ProductCard';
import { Skeleton } from '@/components/Skeleton';
import { Text } from '@/components/Text';
import { getStorefrontClient } from '@/storefront/client';
import type { CollectionDetail } from '@/storefront/types';
import { colors, spacing } from '@/theme/tokens';

export default function CollectionScreen() {
  const { handle } = useLocalSearchParams<{ handle: string }>();
  const [collection, setCollection] = useState<CollectionDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!handle) {
      return;
    }
    let cancelled = false;
    getStorefrontClient()
      .getCollection(handle)
      .then((data) => {
        if (!cancelled) {
          setCollection(data);
          setError(null);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load this collection');
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [handle, reloadKey]);

  return (
    <ScrollView style={styles.safe} contentContainerStyle={styles.content}>
      {loading ? <Skeleton height={36} width="60%" /> : null}
      {error ? (
        <View style={styles.block}>
          <Text variant="body" tone="muted">
            This collection could not load. Try again.
          </Text>
          <Button label="Retry" onPress={() => setReloadKey((value) => value + 1)} />
        </View>
      ) : null}
      <Text variant="display">{collection?.title ?? 'Collection'}</Text>
      {collection?.description ? (
        <Text variant="body" tone="muted">
          {collection.description}
        </Text>
      ) : null}
      {!loading && collection && collection.products.length === 0 ? (
        <Text variant="body" tone="muted">
          Nothing here right now.
        </Text>
      ) : null}
      <View style={styles.grid}>
        {collection?.products.map((product) => (
          <ProductCard key={product.id} product={product} width={156} />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.ivory },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  block: { gap: spacing.md },
});
