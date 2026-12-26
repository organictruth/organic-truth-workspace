import { env, STOREFRONT_API_VERSION } from '@/config/env';
import {
  COLLECTION_QUERY,
  PRODUCT_QUERY,
  SEARCH_QUERY,
  SHOP_HOME_QUERY,
} from '@/storefront/documents';
import {
  mapCollectionDetail,
  mapProductDetail,
  mapSearchResults,
  mapShopHome,
  type GraphqlCollection,
  type GraphqlProductCard,
  type GraphqlProductDetail,
  type ShopHomeQueryData,
} from '@/storefront/mapper';
import type { StorefrontClient } from '@/storefront/types';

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

  const response = await fetch(
    `https://${env.storeDomain}/api/${STOREFRONT_API_VERSION}/graphql.json`,
    {
      method: 'POST',
      headers,
      body: JSON.stringify({ query, variables }),
    },
  );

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
        productCount: 8,
        railCount: 8,
      });
      const home = mapShopHome(data);
      return {
        ...home,
        collections: home.collections
          .filter((collection) => collection.products.length > 0)
          .slice(0, 6),
      };
    },
    async getCollection(handle: string) {
      const data = await storefrontFetch<{ collection: GraphqlCollection | null }>(
        COLLECTION_QUERY,
        { handle, productCount: 24 },
      );
      return mapCollectionDetail(data.collection);
    },
    async getProduct(handle: string) {
      const data = await storefrontFetch<{ product: GraphqlProductDetail | null }>(
        PRODUCT_QUERY,
        { handle },
      );
      return mapProductDetail(data.product);
    },
    async search(query: string) {
      const data = await storefrontFetch<{
        search: { nodes: ({ __typename?: string } & Partial<GraphqlProductCard>)[] };
      }>(SEARCH_QUERY, { query, count: 24 });
      return mapSearchResults(data.search.nodes);
    },
  };
}
