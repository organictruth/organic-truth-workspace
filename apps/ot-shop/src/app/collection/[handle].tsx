import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { FlatList, StyleSheet, View, useWindowDimensions } from 'react-native';

import { Button } from '@/components/Button';
import { StackHeaderBack } from '@/components/StackHeaderBack';
import { FilterSheet } from '@/components/FilterSheet';
import { ProductCard } from '@/components/ProductCard';
import { Skeleton } from '@/components/Skeleton';
import { SortChips } from '@/components/SortChips';
import { Text } from '@/components/Text';
import { shopperMessage } from '@/errors/shopperMessage';
import { getStorefrontClient } from '@/storefront/client';
import type {
  CollectionDetail,
  CollectionSort,
  ProductCardModel,
  ProductFilterInput,
} from '@/storefront/types';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';

const SORT_OPTIONS: { id: CollectionSort; label: string }[] = [
  { id: 'featured', label: 'Featured' },
  { id: 'best-selling', label: 'Best selling' },
  { id: 'newest', label: 'Newest' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
];

export default function CollectionScreen() {
  const { handle } = useLocalSearchParams<{ handle: string }>();
  const router = useRouter();
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const columns = width >= 768 ? 3 : 2;
  const contentWidth = Math.min(width, 960);
  const cardWidth = Math.floor(
    (contentWidth - spacing.lg * 2 - spacing.md * (columns - 1)) / columns,
  );

  const [collection, setCollection] = useState<CollectionDetail | null>(null);
  const [products, setProducts] = useState<ProductCardModel[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [sort, setSort] = useState<CollectionSort>('featured');
  const [selectedFilterIds, setSelectedFilterIds] = useState<string[]>([]);
  const [filterInputs, setFilterInputs] = useState<ProductFilterInput[]>([]);

  useEffect(() => {
    if (!handle) {
      return;
    }
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (!cancelled) {
        setLoading(true);
        setProducts([]);
      }
    });
    getStorefrontClient()
      .getCollection(handle, { sort, filters: filterInputs })
      .then((data) => {
        if (!cancelled) {
          setCollection(data);
          setProducts(data?.products ?? []);
          setError(null);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(shopperMessage(err, 'Unable to load this collection'));
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [filterInputs, handle, reloadKey, sort]);

  const header = useMemo(
    () => (
      <View style={styles.header}>
        {loading ? <Skeleton height={36} width="60%" /> : null}
        {error ? (
          <View style={styles.block}>
            <Text variant="body" tone="muted">
              This collection could not load. Try again.
            </Text>
            <Button
              label="Retry"
              onPress={() => {
                setLoading(true);
                setReloadKey((value) => value + 1);
              }}
            />
          </View>
        ) : null}
        <Text variant="title">{collection?.title ?? 'Collection'}</Text>
        {collection?.description ? (
          <Text variant="body" tone="muted">
            {collection.description}
          </Text>
        ) : null}
        <SortChips
          testID="collection-sort"
          options={SORT_OPTIONS}
          value={sort}
          onChange={(value) => {
            setLoading(true);
            setSort(value);
          }}
        />
        <FilterSheet
          filters={collection?.filters ?? []}
          selectedIds={selectedFilterIds}
          onApply={(ids, inputs) => {
            setLoading(true);
            setSelectedFilterIds(ids);
            setFilterInputs(inputs);
          }}
        />
        {!loading && collection && products.length === 0 ? (
          <View style={styles.block}>
            <Text variant="body" tone="muted">
              Nothing here right now.
            </Text>
            <Button
              label="Back to shop"
              variant="secondary"
              onPress={() => router.replace('/')}
            />
          </View>
        ) : null}
      </View>
    ),
    [collection, error, loading, products.length, router, selectedFilterIds, sort],
  );

  return (
    <>
      <Stack.Screen options={{ headerLeft: () => <StackHeaderBack /> }} />
      <FlatList
        testID="collection-screen"
        style={[styles.safe, { backgroundColor: theme.background }]}
        data={products}
        key={columns}
        keyExtractor={(item) => item.id}
        numColumns={columns}
        initialNumToRender={8}
        windowSize={7}
        onEndReachedThreshold={0.4}
        onEndReached={() => {
          if (
            !handle ||
            loading ||
            loadingMore ||
            !collection?.pageInfo.hasNextPage ||
            !collection.pageInfo.endCursor
          ) {
            return;
          }
          setLoadingMore(true);
          getStorefrontClient()
            .getCollection(handle, {
              after: collection.pageInfo.endCursor,
              sort,
              filters: filterInputs,
            })
            .then((data) => {
              setCollection(data);
              setProducts((current) => [...current, ...(data?.products ?? [])]);
            })
            .catch((err: unknown) => {
              setError(shopperMessage(err, 'Unable to load more pieces'));
            })
            .finally(() => setLoadingMore(false));
        }}
        ListHeaderComponent={header}
        ListFooterComponent={
          loadingMore ? (
            <View style={styles.footer}>
              <Skeleton height={24} width="40%" />
            </View>
          ) : undefined
        }
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.content}
        renderItem={({ item }) => <ProductCard product={item} width={cardWidth} />}
      />
    </>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
  },
  header: { gap: spacing.md, marginBottom: spacing.md },
  row: { gap: spacing.md },
  block: { gap: spacing.md },
  footer: { paddingVertical: spacing.md },
});
