import { Link, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';

import { Button } from '@/components/Button';
import { FilterSheet } from '@/components/FilterSheet';
import { ProductCard } from '@/components/ProductCard';
import { Skeleton } from '@/components/Skeleton';
import { SortChips } from '@/components/SortChips';
import { Text } from '@/components/Text';
import { shopperMessage } from '@/errors/shopperMessage';
import {
  clearRecentSearches,
  loadRecentSearches,
  saveRecentSearch,
} from '@/search/recentSearches';
import { getStorefrontClient } from '@/storefront/client';
import type {
  PredictiveSearchResult,
  ProductCardModel,
  ProductFilterInput,
  SearchPage,
  SearchSort,
} from '@/storefront/types';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, radii, spacing } from '@/theme/tokens';

const SORT_OPTIONS: { id: SearchSort; label: string }[] = [
  { id: 'relevance', label: 'Relevance' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
];

export default function SearchScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const columns = width >= 768 ? 3 : 2;
  const contentWidth = Math.min(width, 960);
  const cardWidth = Math.floor(
    (contentWidth - spacing.lg * 2 - spacing.lg * (columns - 1)) / columns,
  );

  const [query, setQuery] = useState('');
  const [page, setPage] = useState<SearchPage | null>(null);
  const [products, setProducts] = useState<ProductCardModel[]>([]);
  const [predictive, setPredictive] = useState<PredictiveSearchResult>({
    queries: [],
    products: [],
  });
  const [recent, setRecent] = useState<string[]>([]);
  const [searched, setSearched] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [modeNotice, setModeNotice] = useState<string | null>(null);
  const [sort, setSort] = useState<SearchSort>('relevance');
  const [selectedFilterIds, setSelectedFilterIds] = useState<string[]>([]);
  const [filterInputs, setFilterInputs] = useState<ProductFilterInput[]>([]);

  useEffect(() => {
    void loadRecentSearches().then(setRecent);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2 || searched) {
      return;
    }
    const handle = setTimeout(() => {
      void getStorefrontClient()
        .predictiveSearch(trimmed)
        .then(setPredictive)
        .catch(() => setPredictive({ queries: [], products: [] }));
    }, 250);
    return () => clearTimeout(handle);
  }, [query, searched]);

  const runSearch = useCallback(
    (
      nextQuery: string,
      after?: string | null,
      append = false,
      overrides?: { sort?: SearchSort; filters?: ProductFilterInput[] },
    ) => {
      const trimmed = nextQuery.trim();
      if (!trimmed) {
        setProducts([]);
        setPage(null);
        setSearched(false);
        setLoading(false);
        setSearchError(null);
        return Promise.resolve();
      }
      setSearchError(null);
      return getStorefrontClient()
        .search(trimmed, {
          after,
          sort: overrides?.sort ?? sort,
          filters: overrides?.filters ?? filterInputs,
        })
        .then(async (result) => {
          let products = result.products;
          if (!append && products.length === 0) {
            const predictive = await getStorefrontClient().predictiveSearch(trimmed);
            products = predictive.products;
          }
          setPage({ ...result, products });
          setProducts((current) => (append ? [...current, ...products] : products));
          setSearched(true);
          if (!append) {
            return saveRecentSearch(trimmed).then(setRecent);
          }
          return undefined;
        })
        .catch((error: unknown) => {
          setSearchError(shopperMessage(error, 'Search failed'));
          setProducts([]);
          setSearched(true);
        })
        .finally(() => setLoading(false));
    },
    [filterInputs, sort],
  );

  const header = useMemo(
    () => (
      <View style={styles.header}>
        <TextInput
          value={query}
          onChangeText={(value) => {
            setQuery(value);
            setSearched(false);
            setModeNotice(null);
          }}
          placeholder="Search by text, image, or barcode"
          placeholderTextColor={theme.textMuted}
          accessibilityLabel="Search by text, image, or barcode"
          testID="search-input"
          returnKeyType="search"
          onSubmitEditing={() => {
            setLoading(true);
            void runSearch(query).finally(() => setLoading(false));
          }}
          style={[styles.input, { color: theme.text, backgroundColor: theme.surface }]}
        />
        <Button
          label="Search"
          testID="search-submit"
          onPress={() => {
            setLoading(true);
            void runSearch(query).finally(() => setLoading(false));
          }}
        />
        <View style={styles.modes}>
          <Button
            label="Image search"
            variant="secondary"
            onPress={() =>
              setModeNotice(
                'Image search arrives in a later week. Text search works now.',
              )
            }
          />
          <Button
            label="Barcode search"
            variant="secondary"
            testID="barcode-open"
            onPress={() => router.push('/barcode')}
          />
        </View>
        {modeNotice ? (
          <Text variant="bodySmall" tone="muted">
            {modeNotice}
          </Text>
        ) : null}

        {!searched && query.trim().length < 2 ? (
          <View style={styles.block} testID="search-empty">
            <Text variant="heading">Recent searches</Text>
            {recent.length === 0 ? (
              <Text variant="body" tone="muted">
                Search for a piece, scent, or collection.
              </Text>
            ) : (
              recent.map((item) => (
                <Pressable
                  key={item}
                  accessibilityRole="button"
                  accessibilityLabel={`Search ${item}`}
                  onPress={() => {
                    setQuery(item);
                    setLoading(true);
                    void runSearch(item).finally(() => setLoading(false));
                  }}
                  style={styles.recent}
                >
                  <Text variant="body">{item}</Text>
                </Pressable>
              ))
            )}
            {recent.length > 0 ? (
              <Button
                label="Clear recent searches"
                variant="ghost"
                onPress={() => {
                  void clearRecentSearches().then(() => setRecent([]));
                }}
              />
            ) : null}
          </View>
        ) : null}

        {!searched && query.trim().length >= 2 ? (
          <View style={styles.block} testID="predictive-search">
            {predictive.queries.map((suggestion) => (
              <Pressable
                key={suggestion}
                accessibilityRole="button"
                accessibilityLabel={`Search ${suggestion}`}
                onPress={() => {
                  setQuery(suggestion);
                  setLoading(true);
                  void runSearch(suggestion).finally(() => setLoading(false));
                }}
                style={styles.recent}
              >
                <Text variant="body">{suggestion}</Text>
              </Pressable>
            ))}
            {predictive.products.map((product) => (
              <Link key={product.id} href={`/product/${product.handle}`} asChild>
                <Pressable
                  accessibilityRole="link"
                  accessibilityLabel={product.title}
                  style={styles.recent}
                >
                  <Text variant="body">{product.title}</Text>
                </Pressable>
              </Link>
            ))}
          </View>
        ) : null}

        {searched ? (
          <View style={styles.block}>
            <SortChips
              testID="search-sort"
              options={SORT_OPTIONS}
              value={sort}
              onChange={(value) => {
                setLoading(true);
                setSort(value);
                void runSearch(query, null, false, { sort: value });
              }}
            />
            <FilterSheet
              filters={page?.filters ?? []}
              selectedIds={selectedFilterIds}
              onApply={(ids, inputs) => {
                setLoading(true);
                setSelectedFilterIds(ids);
                setFilterInputs(inputs);
                void runSearch(query, null, false, { filters: inputs });
              }}
            />
          </View>
        ) : null}

        {loading ? <Skeleton height={24} width="40%" /> : null}

        {searchError ? (
          <View style={styles.block}>
            <Text variant="body" tone="muted">
              Search could not load. Try again.
            </Text>
            <Button label="Retry" onPress={() => runSearch(query)} />
          </View>
        ) : null}
        {searched && !loading && !searchError && products.length === 0 ? (
          <View style={styles.block} testID="search-no-results">
            <Text variant="body" tone="muted">
              No pieces matched that search.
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
    [
      loading,
      modeNotice,
      page?.filters,
      predictive.products,
      predictive.queries,
      products.length,
      query,
      recent,
      router,
      runSearch,
      searchError,
      searched,
      selectedFilterIds,
      sort,
      theme.surface,
      theme.text,
      theme.textMuted,
    ],
  );

  return (
    <FlatList
      testID="search-screen"
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      style={[styles.safe, { backgroundColor: theme.background }]}
      data={searched ? products : []}
      key={columns}
      keyExtractor={(item) => item.id}
      numColumns={columns}
      initialNumToRender={8}
      windowSize={7}
      onEndReachedThreshold={0.4}
      onEndReached={() => {
        if (
          !searched ||
          loading ||
          loadingMore ||
          !page?.pageInfo.hasNextPage ||
          !page.pageInfo.endCursor
        ) {
          return;
        }
        setLoadingMore(true);
        runSearch(query, page.pageInfo.endCursor, true).finally(() =>
          setLoadingMore(false),
        );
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
  header: { gap: spacing.md, marginBottom: spacing.md },
  input: {
    minHeight: 48,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    fontFamily: fonts.body,
  },
  modes: { gap: spacing.sm },
  block: { gap: spacing.sm },
  recent: { minHeight: 44, justifyContent: 'center' },
  row: { gap: spacing.lg },
  footer: { paddingVertical: spacing.md },
});
