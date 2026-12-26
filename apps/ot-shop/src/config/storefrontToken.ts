export const STOREFRONT_TOKEN_ENV = 'EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN';

export function missingStorefrontTokenMessage(): string {
  return `${STOREFRONT_TOKEN_ENV} is required for production builds so Storefront can read app_remote_config.`;
}

export type StorefrontTokenEnv = {
  EAS_BUILD?: string;
  EAS_BUILD_PROFILE?: string;
  EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN?: string;
};

export function assertProductionEasStorefrontToken(
  env: StorefrontTokenEnv = process.env as StorefrontTokenEnv,
): void {
  const easBuild = env.EAS_BUILD === 'true' || env.EAS_BUILD === '1';
  if (!easBuild || env.EAS_BUILD_PROFILE !== 'production') {
    return;
  }
  if (!env.EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN?.trim()) {
    throw new Error(missingStorefrontTokenMessage());
  }
}

export function warnIfStorefrontTokenMissing(
  token: string,
  isDev: boolean,
  warn: (message: string) => void = console.warn,
): void {
  if (!isDev || token.trim()) {
    return;
  }
  warn(
    `${STOREFRONT_TOKEN_ENV} is missing. Tokenless catalog reads work, but remote config metaobjects need the Headless public Storefront token.`,
  );
}
