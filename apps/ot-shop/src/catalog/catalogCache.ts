import AsyncStorage from '@react-native-async-storage/async-storage';

import type { ShopHome } from '@/storefront/types';

const KEY = 'ot-shop.catalog.home.v1';

export async function readCachedShopHome(): Promise<ShopHome | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as ShopHome) : null;
  } catch {
    return null;
  }
}

export async function writeCachedShopHome(home: ShopHome): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(home));
}
