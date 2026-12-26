import { SUPPORT_EMAIL } from '@/config/links';

export const STOREFRONT_API_VERSION = '2026-10';
export const SHOPIFY_SHOP_ID = '81841127734';
export const SHOPIFY_STORE_DOMAIN = '165e83-2.myshopify.com';
export const SHOPIFY_PUBLIC_DOMAIN = 'organictruth.shop';

export type RemoteConfigSource = 'bundled' | 'url' | 'metaobject';
export type CatalogMode = 'live' | 'mock';

function readPublic(value: string | undefined): string {
  return value?.trim() ?? '';
}

function readCatalogMode(value: string | undefined): CatalogMode {
  return readPublic(value).toLowerCase() === 'mock' ? 'mock' : 'live';
}

export function isProductionBuild(): boolean {
  return typeof __DEV__ !== 'undefined'
    ? !__DEV__
    : process.env.NODE_ENV === 'production';
}

export const env = {
  storeDomain:
    readPublic(process.env.EXPO_PUBLIC_SHOPIFY_STORE_DOMAIN) || SHOPIFY_STORE_DOMAIN,
  storefrontToken: readPublic(process.env.EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN),
  supportEmail: readPublic(process.env.EXPO_PUBLIC_SUPPORT_EMAIL) || SUPPORT_EMAIL,
  customerAccountClientId: readPublic(
    process.env.EXPO_PUBLIC_SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID,
  ),
  catalogMode: readCatalogMode(process.env.EXPO_PUBLIC_CATALOG_MODE),
  remoteConfigSource: (readPublic(process.env.EXPO_PUBLIC_REMOTE_CONFIG_SOURCE) ||
    (isProductionBuild() ? 'metaobject' : 'bundled')) as RemoteConfigSource,
  remoteConfigUrl: readPublic(process.env.EXPO_PUBLIC_REMOTE_CONFIG_URL),
  remoteConfigMetaobjectType:
    readPublic(process.env.EXPO_PUBLIC_REMOTE_CONFIG_METAOBJECT_TYPE) ||
    'app_remote_config',
  remoteConfigMetaobjectHandle:
    readPublic(process.env.EXPO_PUBLIC_REMOTE_CONFIG_METAOBJECT_HANDLE) || 'current',
  webOnlyProductTag:
    readPublic(process.env.EXPO_PUBLIC_WEB_ONLY_PRODUCT_TAG) || 'channel:os-only',
  applePayMerchantId: isFreeAppleTeamFlag()
    ? ''
    : readPublic(process.env.EXPO_PUBLIC_APPLE_PAY_MERCHANT_ID),
  freeAppleTeam: isFreeAppleTeamFlag(),
};

function isFreeAppleTeamFlag(): boolean {
  return (
    readPublic(process.env.EXPO_PUBLIC_OT_FREE_APPLE_TEAM) === '1' ||
    readPublic(process.env.OT_FREE_APPLE_TEAM) === '1'
  );
}

export function isFreeAppleTeam(): boolean {
  return env.freeAppleTeam;
}

export function isMockCatalogMode(): boolean {
  if (isProductionBuild()) {
    return false;
  }
  return env.catalogMode === 'mock';
}

export function isRemoteConfigSource(value: string): value is RemoteConfigSource {
  return value === 'bundled' || value === 'url' || value === 'metaobject';
}
