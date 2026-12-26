import type { CollectionSort, ProductFilterInput, SearchSort } from '@/storefront/types';

export const COLLECTION_PAGE_SIZE = 24;
export const SEARCH_PAGE_SIZE = 24;

export function collectionSortVariables(sort: CollectionSort = 'featured'): {
  sortKey: 'COLLECTION_DEFAULT' | 'PRICE' | 'CREATED' | 'BEST_SELLING';
  reverse: boolean;
} {
  switch (sort) {
    case 'featured':
      return { sortKey: 'COLLECTION_DEFAULT', reverse: false };
    case 'price-asc':
      return { sortKey: 'PRICE', reverse: false };
    case 'price-desc':
      return { sortKey: 'PRICE', reverse: true };
    case 'newest':
      return { sortKey: 'CREATED', reverse: true };
    case 'best-selling':
      return { sortKey: 'BEST_SELLING', reverse: false };
    default: {
      const exhaustive: never = sort;
      return exhaustive;
    }
  }
}

export function searchSortVariables(sort: SearchSort = 'relevance'): {
  sortKey: 'RELEVANCE' | 'PRICE';
  reverse: boolean;
} {
  switch (sort) {
    case 'relevance':
      return { sortKey: 'RELEVANCE', reverse: false };
    case 'price-asc':
      return { sortKey: 'PRICE', reverse: false };
    case 'price-desc':
      return { sortKey: 'PRICE', reverse: true };
    default: {
      const exhaustive: never = sort;
      return exhaustive;
    }
  }
}

export function parseFilterInput(input: string): ProductFilterInput | null {
  try {
    const parsed: unknown = JSON.parse(input);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return null;
    }
    return parsed as ProductFilterInput;
  } catch {
    return null;
  }
}

export function selectedFilterInputs(
  selectedIds: string[],
  values: { id: string; input: string }[],
): ProductFilterInput[] {
  return selectedIds
    .map((id) => values.find((value) => value.id === id))
    .map((value) => (value ? parseFilterInput(value.input) : null))
    .filter((value): value is ProductFilterInput => value !== null);
}

export function normalizeScanCode(code: string): string {
  return code.trim();
}

export function codesMatch(
  left: string | null | undefined,
  right: string | null | undefined,
): boolean {
  const a = left?.trim().toLowerCase() ?? '';
  const b = right?.trim().toLowerCase() ?? '';
  return Boolean(a) && a === b;
}

export function variantMatchesCode(
  variant: { barcode?: string | null; sku?: string | null },
  code: string,
): boolean {
  return codesMatch(variant.barcode, code) || codesMatch(variant.sku, code);
}

export function htmlToPlainText(html: string): string {
  return html
    .replace(/<\s*br\s*\/?\s*>/gi, '\n')
    .replace(/<\/\s*p\s*>/gi, '\n\n')
    .replace(/<\/\s*li\s*>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function descriptionBlocks(html: string, fallback: string): string[] {
  const source = html.trim() ? htmlToPlainText(html) : fallback.trim();
  if (!source) {
    return [];
  }
  return source
    .split(/\n{2,}/)
    .map((block) => block.replace(/\n+/g, ' ').trim())
    .filter(Boolean);
}

export function queryTokens(query: string): string[] {
  return query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length >= 3);
}

export function resultsLookRelevant(
  query: string,
  products: { title: string; handle: string }[],
): boolean {
  const tokens = queryTokens(query);
  if (tokens.length === 0) {
    return products.length > 0;
  }
  return products.some((product) =>
    tokens.some(
      (token) =>
        product.title.toLowerCase().includes(token) ||
        product.handle.toLowerCase().includes(token),
    ),
  );
}

export function rememberSearch(existing: string[], query: string, limit = 8): string[] {
  const trimmed = query.trim();
  if (!trimmed) {
    return existing;
  }
  const next = [
    trimmed,
    ...existing.filter((item) => item.toLowerCase() !== trimmed.toLowerCase()),
  ];
  return next.slice(0, limit);
}

const COLOR_SWATCHES: Record<string, string> = {
  black: '#1C1916',
  white: '#F7F4EF',
  ivory: '#FAF7F2',
  cream: '#F3EDE4',
  sand: '#E6DDD1',
  beige: '#D9CBB8',
  brown: '#6B4A32',
  espresso: '#29251F',
  copper: '#8A4526',
  gold: '#C08A64',
  'rose gold': '#C08A64',
  pink: '#C9898A',
  red: '#8A2F2F',
  blue: '#3D5A73',
  green: '#4F6B4A',
  gray: '#8A847C',
  grey: '#8A847C',
  silver: '#C5C1BA',
};

export function isColorOption(name: string): boolean {
  const normalized = name.trim().toLowerCase();
  return normalized === 'color' || normalized === 'colour';
}

export function colorSwatch(value: string): string | null {
  return COLOR_SWATCHES[value.trim().toLowerCase()] ?? null;
}

export function findVariantForOptions<
  T extends { selectedOptions: { name: string; value: string }[] },
>(variants: T[], selected: Record<string, string>): T | undefined {
  return variants.find((variant) =>
    variant.selectedOptions.every((option) => selected[option.name] === option.value),
  );
}

export function optionValueAvailable<
  T extends {
    availableForSale: boolean;
    selectedOptions: { name: string; value: string }[];
  },
>(
  variants: T[],
  optionName: string,
  value: string,
  selected: Record<string, string>,
): boolean {
  return variants.some((variant) => {
    if (!variant.availableForSale) {
      return false;
    }
    return variant.selectedOptions.every((option) => {
      if (option.name === optionName) {
        return option.value === value;
      }
      const chosen = selected[option.name];
      return !chosen || option.value === chosen;
    });
  });
}
