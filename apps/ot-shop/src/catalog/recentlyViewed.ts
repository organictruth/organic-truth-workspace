import AsyncStorage from '@react-native-async-storage/async-storage';

import type { ProductCardModel } from '@/storefront/types';

const STORAGE_KEY = 'ot-shop.recently-viewed';
const LIMIT = 8;

export async function loadRecentlyViewed(): Promise<ProductCardModel[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(isProductCard);
  } catch {
    return [];
  }
}

export async function rememberRecentlyViewed(
  product: ProductCardModel,
): Promise<ProductCardModel[]> {
  const current = await loadRecentlyViewed();
  const next = [product, ...current.filter((item) => item.id !== product.id)].slice(
    0,
    LIMIT,
  );
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

function isProductCard(value: unknown): value is ProductCardModel {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const item = value as Partial<ProductCardModel>;
  return Boolean(item.id && item.handle && item.title && item.price);
}
