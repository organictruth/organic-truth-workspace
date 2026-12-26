import { isMockCatalogMode } from '@/config/env';
import { createLiveStorefrontClient } from '@/storefront/liveClient';
import { createMockStorefrontClient } from '@/storefront/mockClient';
import type { StorefrontClient } from '@/storefront/types';

let client: StorefrontClient | null = null;

export function getStorefrontClient(): StorefrontClient {
  if (!client) {
    client = isMockCatalogMode()
      ? createMockStorefrontClient()
      : createLiveStorefrontClient();
  }
  return client;
}

export function resetStorefrontClient(): void {
  client = null;
}
