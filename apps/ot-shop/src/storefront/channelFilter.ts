import { env, SHOPIFY_PUBLIC_DOMAIN } from '@/config/env';

export function getWebOnlyProductTag(): string {
  return env.webOnlyProductTag;
}

export function excludeWebOnlyQuery(query?: string): string {
  const exclusion = `-tag:'${getWebOnlyProductTag()}'`;
  const trimmed = query?.trim() ?? '';
  return trimmed ? `${trimmed} ${exclusion}` : exclusion;
}

export function isWebOnlyProduct(tags: string[] | null | undefined): boolean {
  const tag = getWebOnlyProductTag().toLowerCase();
  return (tags ?? []).some((value) => value.toLowerCase() === tag);
}

export function excludeWebOnlyProducts<T extends { tags?: string[] | null }>(
  products: T[],
): T[] {
  return products.filter((product) => !isWebOnlyProduct(product.tags));
}

export function webOnlyStoreUrl(handle: string): string {
  return `https://${SHOPIFY_PUBLIC_DOMAIN}/products/${handle}`;
}
