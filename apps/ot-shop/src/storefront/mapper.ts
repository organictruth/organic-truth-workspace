import { variantMatchesCode } from '@/storefront/catalogBrowse';
import {
  excludeWebOnlyProducts,
  isWebOnlyProduct,
  webOnlyStoreUrl,
} from '@/storefront/channelFilter';
import type {
  BarcodeLookup,
  CatalogFilter,
  CollectionCardModel,
  CollectionDetail,
  ImageAsset,
  Money,
  PageInfo,
  PredictiveSearchResult,
  ProductCardModel,
  ProductDetail,
  ProductLookup,
  ProductVariant,
  SearchPage,
  ShopHome,
} from '@/storefront/types';

type GraphqlImage = {
  url?: string | null;
  altText?: string | null;
} | null;

type GraphqlMoney = {
  amount?: string | null;
  currencyCode?: string | null;
} | null;

export type GraphqlFilter = {
  id: string;
  label: string;
  type?: string | null;
  values?:
    | {
        id: string;
        label: string;
        count?: number | null;
        input?: string | null;
      }[]
    | null;
};

export type GraphqlPageInfo = {
  hasNextPage?: boolean | null;
  endCursor?: string | null;
} | null;

export type GraphqlProductCard = {
  id: string;
  handle: string;
  title: string;
  tags?: string[] | null;
  availableForSale?: boolean | null;
  featuredImage?: GraphqlImage;
  priceRange?: { minVariantPrice?: GraphqlMoney } | null;
  compareAtPriceRange?: { minVariantPrice?: GraphqlMoney } | null;
};

export type GraphqlCollection = {
  id: string;
  handle: string;
  title: string;
  description?: string | null;
  image?: GraphqlImage;
  products?: {
    nodes?: GraphqlProductCard[] | null;
    filters?: GraphqlFilter[] | null;
    pageInfo?: GraphqlPageInfo;
  } | null;
};

export type GraphqlProductDetail = GraphqlProductCard & {
  description?: string | null;
  descriptionHtml?: string | null;
  availableForSale?: boolean | null;
  images?: { nodes?: GraphqlImage[] | null } | null;
  options?: { name: string; values: string[] }[] | null;
  variants?: {
    nodes?:
      | {
          id: string;
          title: string;
          availableForSale?: boolean | null;
          barcode?: string | null;
          sku?: string | null;
          quantityRule?: {
            minimum?: number | null;
            maximum?: number | null;
            increment?: number | null;
          } | null;
          selectedOptions?: { name: string; value: string }[] | null;
          price?: GraphqlMoney;
          compareAtPrice?: GraphqlMoney;
          image?: GraphqlImage;
        }[]
      | null;
  } | null;
};

export type GraphqlBarcodeProduct = {
  id: string;
  handle: string;
  title: string;
  tags?: string[] | null;
  variants?: {
    nodes?: { id: string; barcode?: string | null; sku?: string | null }[] | null;
  } | null;
};

export type ShopHomeQueryData = {
  collections?: { nodes?: GraphqlCollection[] | null } | null;
  products?: { nodes?: GraphqlProductCard[] | null } | null;
};

const EMPTY_PAGE: PageInfo = { hasNextPage: false, endCursor: null };

export function mapMoney(money: GraphqlMoney | undefined): Money | null {
  if (!money?.amount || !money.currencyCode) {
    return null;
  }
  return { amount: money.amount, currencyCode: money.currencyCode };
}

export function mapImage(image: GraphqlImage | undefined): ImageAsset | null {
  if (!image?.url) {
    return null;
  }
  return { url: image.url, altText: image.altText ?? null };
}

export function mapFilters(filters: GraphqlFilter[] | null | undefined): CatalogFilter[] {
  return (filters ?? []).map((filter) => ({
    id: filter.id,
    label: filter.label,
    type: filter.type ?? 'LIST',
    values: (filter.values ?? []).map((value) => ({
      id: value.id,
      label: value.label,
      count: value.count ?? 0,
      input: value.input ?? '',
    })),
  }));
}

export function mapPageInfo(pageInfo: GraphqlPageInfo | undefined): PageInfo {
  return {
    hasNextPage: Boolean(pageInfo?.hasNextPage),
    endCursor: pageInfo?.endCursor ?? null,
  };
}

export function mapProductCard(node: GraphqlProductCard): ProductCardModel {
  const price = mapMoney(node.priceRange?.minVariantPrice) ?? {
    amount: '0',
    currencyCode: 'USD',
  };
  const compareAt = mapMoney(node.compareAtPriceRange?.minVariantPrice);
  const compareAtPrice =
    compareAt &&
    Number.isFinite(Number(compareAt.amount)) &&
    Number(compareAt.amount) > Number(price.amount)
      ? compareAt
      : null;

  return {
    id: node.id,
    handle: node.handle,
    title: node.title,
    image: mapImage(node.featuredImage),
    price,
    compareAtPrice,
    availableForSale: node.availableForSale ?? true,
  };
}

export function mapCollectionCard(node: GraphqlCollection): CollectionCardModel {
  return {
    id: node.id,
    handle: node.handle,
    title: node.title,
    image: mapImage(node.image),
    products: excludeWebOnlyProducts(node.products?.nodes ?? []).map(mapProductCard),
  };
}

export function mapShopHome(data: ShopHomeQueryData): ShopHome {
  return {
    collections: (data.collections?.nodes ?? [])
      .map(mapCollectionCard)
      .filter((collection) => collection.products.length > 0),
    newArrivals: excludeWebOnlyProducts(data.products?.nodes ?? []).map(mapProductCard),
  };
}

export function mapCollectionDetail(
  node: GraphqlCollection | null | undefined,
): CollectionDetail | null {
  if (!node) {
    return null;
  }
  return {
    id: node.id,
    handle: node.handle,
    title: node.title,
    description: node.description ?? '',
    image: mapImage(node.image),
    products: excludeWebOnlyProducts(node.products?.nodes ?? []).map(mapProductCard),
    filters: mapFilters(node.products?.filters),
    pageInfo: mapPageInfo(node.products?.pageInfo) ?? EMPTY_PAGE,
  };
}

function mapVariant(
  node: NonNullable<NonNullable<GraphqlProductDetail['variants']>['nodes']>[number],
): ProductVariant {
  return {
    id: node.id,
    title: node.title,
    availableForSale: Boolean(node.availableForSale),
    selectedOptions: node.selectedOptions ?? [],
    price: mapMoney(node.price) ?? { amount: '0', currencyCode: 'USD' },
    compareAtPrice: mapMoney(node.compareAtPrice),
    image: mapImage(node.image),
    barcode: node.barcode ?? null,
    sku: node.sku ?? null,
    quantityRule: {
      minimum: node.quantityRule?.minimum ?? 1,
      maximum: node.quantityRule?.maximum ?? null,
      increment: node.quantityRule?.increment ?? 1,
    },
  };
}

export function mapProductLookup(
  node: GraphqlProductDetail | null | undefined,
): ProductLookup {
  if (!node) {
    return { status: 'missing' };
  }
  if (isWebOnlyProduct(node.tags)) {
    return {
      status: 'web-only',
      handle: node.handle,
      title: node.title,
      storeUrl: webOnlyStoreUrl(node.handle),
    };
  }
  const product = mapProductDetail(node);
  return product ? { status: 'available', product } : { status: 'missing' };
}

export function mapProductDetail(
  node: GraphqlProductDetail | null | undefined,
  recommendations: GraphqlProductCard[] = [],
): ProductDetail | null {
  if (!node || isWebOnlyProduct(node.tags)) {
    return null;
  }

  const card = mapProductCard(node);
  const images = (node.images?.nodes ?? [])
    .map((image) => mapImage(image))
    .filter((image): image is ImageAsset => image !== null);

  return {
    ...card,
    description: node.description ?? '',
    descriptionHtml: node.descriptionHtml ?? '',
    availableForSale: Boolean(node.availableForSale),
    images: images.length > 0 ? images : card.image ? [card.image] : [],
    options: node.options ?? [],
    variants: (node.variants?.nodes ?? []).map(mapVariant),
    recommendations: excludeWebOnlyProducts(recommendations).map(mapProductCard),
  };
}

export function mapSearchResults(
  nodes: ({ __typename?: string } & Partial<GraphqlProductCard>)[] | null | undefined,
): ProductCardModel[] {
  return excludeWebOnlyProducts(
    (nodes ?? []).filter((node): node is GraphqlProductCard =>
      Boolean(node.id && node.handle && node.title),
    ),
  ).map(mapProductCard);
}

export function mapSearchPage(data: {
  nodes?: ({ __typename?: string } & Partial<GraphqlProductCard>)[] | null;
  productFilters?: GraphqlFilter[] | null;
  pageInfo?: GraphqlPageInfo;
}): SearchPage {
  return {
    products: mapSearchResults(data.nodes),
    filters: mapFilters(data.productFilters),
    pageInfo: mapPageInfo(data.pageInfo),
  };
}

export function mapPredictiveSearch(data: {
  queries?: { text?: string | null }[] | null;
  products?: GraphqlProductCard[] | null;
}): PredictiveSearchResult {
  return {
    queries: (data.queries ?? []).map((item) => item.text?.trim() ?? '').filter(Boolean),
    products: excludeWebOnlyProducts(data.products ?? []).map(mapProductCard),
  };
}

export function mapBarcodeLookup(
  products: GraphqlBarcodeProduct[] | null | undefined,
  code: string,
): BarcodeLookup {
  const match = (products ?? []).find((product) =>
    (product.variants?.nodes ?? []).some((variant) => variantMatchesCode(variant, code)),
  );
  if (!match) {
    return { status: 'missing', code };
  }
  if (isWebOnlyProduct(match.tags)) {
    return {
      status: 'web-only',
      handle: match.handle,
      title: match.title,
      storeUrl: webOnlyStoreUrl(match.handle),
    };
  }
  return { status: 'available', handle: match.handle, title: match.title };
}
