import { customerAccountFetch } from '@/auth/customerAccountApi';
import { WISHLIST_METAFIELD_QUERY, WISHLIST_METAFIELD_SET } from '@/account/documents';
import { getStorefrontClient } from '@/storefront/client';
import type { ProductCardModel } from '@/storefront/types';

export const WISHLIST_METAFIELD_NAMESPACE = 'organic_truth';
export const WISHLIST_METAFIELD_KEY = 'wishlist';
export const WISHLIST_METAFIELD_TYPE = 'json';

export type WishlistRecord = {
  id: string;
  handle: string;
};

export function mergeWishlistRecords(
  local: WishlistRecord[],
  remote: WishlistRecord[],
): WishlistRecord[] {
  const seen = new Set<string>();
  const merged: WishlistRecord[] = [];
  for (const item of [...remote, ...local]) {
    if (!item.id || seen.has(item.id)) {
      continue;
    }
    seen.add(item.id);
    merged.push(item);
  }
  return merged;
}

export async function dropWebOnlyWishlistItems(
  items: ProductCardModel[],
): Promise<ProductCardModel[]> {
  const client = getStorefrontClient();
  const kept: ProductCardModel[] = [];
  for (const item of items) {
    const lookup = await client.getProduct(item.handle);
    if (lookup.status === 'available') {
      kept.push(item);
    }
  }
  return kept;
}

export async function readRemoteWishlist(): Promise<WishlistRecord[]> {
  const data = await customerAccountFetch<{
    customer: { metafield?: { value?: string | null } | null };
  }>(WISHLIST_METAFIELD_QUERY, {
    namespace: WISHLIST_METAFIELD_NAMESPACE,
    key: WISHLIST_METAFIELD_KEY,
  });
  const raw = data.customer.metafield?.value;
  if (!raw) {
    return [];
  }
  try {
    const parsed = JSON.parse(raw) as WishlistRecord[];
    return Array.isArray(parsed) ? parsed.filter((item) => item.id && item.handle) : [];
  } catch {
    return [];
  }
}

export async function writeRemoteWishlist(
  customerId: string,
  items: WishlistRecord[],
): Promise<void> {
  const data = await customerAccountFetch<{
    metafieldsSet: { userErrors?: { message?: string | null }[] | null };
  }>(WISHLIST_METAFIELD_SET, {
    metafields: [
      {
        ownerId: customerId,
        namespace: WISHLIST_METAFIELD_NAMESPACE,
        key: WISHLIST_METAFIELD_KEY,
        type: WISHLIST_METAFIELD_TYPE,
        value: JSON.stringify(items),
      },
    ],
  });
  const message = data.metafieldsSet.userErrors?.find((error) => error.message)?.message;
  if (message) {
    throw new Error(message);
  }
}
