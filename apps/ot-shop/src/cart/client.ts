import { createLiveCartClient } from '@/cart/liveCart';
import { createMockCartClient } from '@/cart/mockCart';
import type { CartClient } from '@/cart/types';
import { isMockCatalogMode } from '@/config/env';

let client: CartClient | null = null;

export function getCartClient(): CartClient {
  if (!client) {
    client = isMockCatalogMode() ? createMockCartClient() : createLiveCartClient();
  }
  return client;
}

export function resetCartClient(): void {
  client = null;
}
