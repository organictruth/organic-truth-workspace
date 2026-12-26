import { env, STOREFRONT_API_VERSION } from '@/config/env';
import { isRetryableStatus, withRetry } from '@/net/retry';
import {
  COLLECTION_PAGE_SIZE,
  SEARCH_PAGE_SIZE,
  collectionSortVariables,
  normalizeScanCode,
  searchSortVariables,
} from '@/storefront/catalogBrowse';
import { excludeWebOnlyQuery } from '@/storefront/channelFilter';
import {
  BARCODE_LOOKUP_QUERY,
  COLLECTION_QUERY,
  PREDICTIVE_SEARCH_QUERY,
  PRODUCT_QUERY,
  PRODUCT_RECOMMENDATIONS_QUERY,
  SEARCH_QUERY,
  SHOP_HOME_QUERY,
} from '@/storefront/documents';
import {
  mapBarcodeLookup,
  mapCollectionDetail,
  mapPredictiveSearch,
  mapProductDetail,
  mapProductLookup,
  mapSearchPage,
  mapShopHome,
  type GraphqlBarcodeProduct,
  type GraphqlCollection,
  type GraphqlFilter,
  type GraphqlPageInfo,
  type GraphqlProductCard,
  type GraphqlProductDetail,
  type ShopHomeQueryData,
} from '@/storefront/mapper';
import type {
  CollectionBrowseOptions,
  SearchBrowseOptions,
  StorefrontClient,
} from '@/storefront/types';

type GraphqlResponse<T> = {
  data?: T;
  errors?: { message: string }[];
};

export async function storefrontFetch<T>(
  query: string,
  variables?: Record<string, unknown>,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (env.storefrontToken) {
    headers['X-Shopify-Storefront-Access-Token'] = env.storefrontToken;
  }

  const response = await withRetry(async () => {
    const next = await fetch(
      `https://${env.storeDomain}/api/${STOREFRONT_API_VERSION}/graphql.json`,
      {
        method: 'POST',
        headers,
        body: JSON.stringify({ query, variables }),
      },
    );
    if (!next.ok && isRetryableStatus(next.status)) {
      throw new Error(`Storefront request failed (${next.status})`);
    }
    return next;
  });

  if (!response.ok) {
    throw new Error(`Storefront request failed (${response.status})`);
  }

  const json = (await response.json()) as GraphqlResponse<T>;
  if (json.errors?.length) {
    throw new Error(json.errors[0]?.message ?? 'Storefront query failed');
  }
  if (!json.data) {
    throw new Error('Storefront query returned no data');
  }
  return json.data;
}

export function createLiveStorefrontClient(): StorefrontClient {
  return {
    mode: 'live',
    async getShopHome() {
      const data = await storefrontFetch<ShopHomeQueryData>(SHOP_HOME_QUERY, {
        collectionCount: 12,
        productCount: 12,
        railCount: 16,
        productQuery: excludeWebOnlyQuery(),
      });
      const home = mapShopHome(data);
      return {
        ...home,
        collections: home.collections
          .filter((collection) => collection.products.length > 0)
          .map((collection) => ({
            ...collection,
            products: collection.products.slice(0, 8),
          }))
          .slice(0, 6),
        newArrivals: home.newArrivals.slice(0, 8),
      };
    },
    async getCollection(handle: string, options: CollectionBrowseOptions = {}) {
      const sort = collectionSortVariables(options.sort);
      const data = await storefrontFetch<{ collection: GraphqlCollection | null }>(
        COLLECTION_QUERY,
        {
          handle,
          productCount: COLLECTION_PAGE_SIZE,
          after: options.after ?? null,
          sortKey: sort.sortKey,
          reverse: sort.reverse,
          filters: options.filters ?? [],
        },
      );
      return mapCollectionDetail(data.collection);
    },
    async getProduct(handle: string) {
      const data = await storefrontFetch<{ product: GraphqlProductDetail | null }>(
        PRODUCT_QUERY,
        { handle },
      );
      const lookup = mapProductLookup(data.product);
      if (lookup.status !== 'available' || !data.product?.id) {
        return lookup;
      }
      try {
        const related = await storefrontFetch<{
          productRecommendations: GraphqlProductCard[] | null;
        }>(PRODUCT_RECOMMENDATIONS_QUERY, { productId: data.product.id });
        const product = mapProductDetail(
          data.product,
          (related.productRecommendations ?? []).filter((item) => item.handle !== handle),
        );
        return product ? { status: 'available', product } : lookup;
      } catch {
        return lookup;
      }
    },
    async search(query: string, options: SearchBrowseOptions = {}) {
      const sort = searchSortVariables(options.sort);
      // Search ranking breaks when the web-only tag clause is appended:
      // nonsense queries can return unrelated hits, and typo matches do not
      // contain the misspelled token. Query the shopper text, then drop
      // web-only products in the mapper.
      const data = await storefrontFetch<{
        search: {
          nodes: ({ __typename?: string } & Partial<GraphqlProductCard>)[];
          productFilters?: GraphqlFilter[] | null;
          pageInfo?: GraphqlPageInfo;
        };
      }>(SEARCH_QUERY, {
        query: query.trim(),
        count: SEARCH_PAGE_SIZE,
        after: options.after ?? null,
        sortKey: sort.sortKey,
        reverse: sort.reverse,
        productFilters: options.filters ?? [],
      });
      return mapSearchPage(data.search);
    },
    async predictiveSearch(query: string) {
      const trimmed = query.trim();
      if (trimmed.length < 2) {
        return { queries: [], products: [] };
      }
      const data = await storefrontFetch<{
        predictiveSearch: {
          queries?: { text?: string | null }[] | null;
          products?: GraphqlProductCard[] | null;
        };
      }>(PREDICTIVE_SEARCH_QUERY, {
        query: trimmed,
        limit: 6,
      });
      return mapPredictiveSearch(data.predictiveSearch);
    },
    async lookupBarcode(code: string) {
      const normalized = normalizeScanCode(code);
      if (!normalized) {
        return { status: 'missing' as const, code: normalized };
      }
      const data = await storefrontFetch<{
        products: { nodes: GraphqlBarcodeProduct[] };
      }>(BARCODE_LOOKUP_QUERY, { query: normalized });
      return mapBarcodeLookup(data.products.nodes, normalized);
    },
  };
}
