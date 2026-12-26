import {
  excludeWebOnlyProducts,
  isWebOnlyProduct,
  webOnlyStoreUrl,
} from '@/storefront/channelFilter';
import type {
  CollectionCardModel,
  CollectionDetail,
  ImageAsset,
  Money,
  ProductCardModel,
  ProductDetail,
  ProductLookup,
  ProductVariant,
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

export type GraphqlProductCard = {
  id: string;
  handle: string;
  title: string;
  tags?: string[] | null;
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
  products?: { nodes?: GraphqlProductCard[] | null } | null;
};

export type GraphqlProductDetail = GraphqlProductCard & {
  description?: string | null;
  availableForSale?: boolean | null;
  images?: { nodes?: GraphqlImage[] | null } | null;
  options?: { name: string; values: string[] }[] | null;
  variants?: {
    nodes?:
      | {
          id: string;
          title: string;
          availableForSale?: boolean | null;
          selectedOptions?: { name: string; value: string }[] | null;
          price?: GraphqlMoney;
          compareAtPrice?: GraphqlMoney;
          image?: GraphqlImage;
        }[]
      | null;
  } | null;
};

export type ShopHomeQueryData = {
  collections?: { nodes?: GraphqlCollection[] | null } | null;
  products?: { nodes?: GraphqlProductCard[] | null } | null;
};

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
    availableForSale: Boolean(node.availableForSale),
    images: images.length > 0 ? images : card.image ? [card.image] : [],
    options: node.options ?? [],
    variants: (node.variants?.nodes ?? []).map(mapVariant),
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
