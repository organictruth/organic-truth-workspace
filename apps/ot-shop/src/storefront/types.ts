export type Money = {
  amount: string;
  currencyCode: string;
};

export type ImageAsset = {
  url: string;
  altText: string | null;
  local?: number;
};

export type ProductCardModel = {
  id: string;
  handle: string;
  title: string;
  image: ImageAsset | null;
  price: Money;
  compareAtPrice: Money | null;
};

export type CollectionCardModel = {
  id: string;
  handle: string;
  title: string;
  image: ImageAsset | null;
  products: ProductCardModel[];
};

export type ProductOption = {
  name: string;
  values: string[];
};

export type ProductVariant = {
  id: string;
  title: string;
  availableForSale: boolean;
  selectedOptions: { name: string; value: string }[];
  price: Money;
  compareAtPrice: Money | null;
  image: ImageAsset | null;
};

export type ProductDetail = ProductCardModel & {
  description: string;
  availableForSale: boolean;
  images: ImageAsset[];
  options: ProductOption[];
  variants: ProductVariant[];
};

export type CollectionDetail = {
  id: string;
  handle: string;
  title: string;
  description: string;
  image: ImageAsset | null;
  products: ProductCardModel[];
};

export type ShopHome = {
  collections: CollectionCardModel[];
  newArrivals: ProductCardModel[];
};

export type ProductLookup =
  | { status: 'available'; product: ProductDetail }
  | { status: 'web-only'; handle: string; title: string; storeUrl: string }
  | { status: 'missing' };

export type StorefrontClient = {
  mode: 'mock' | 'live';
  getShopHome: () => Promise<ShopHome>;
  getCollection: (handle: string) => Promise<CollectionDetail | null>;
  getProduct: (handle: string) => Promise<ProductLookup>;
  search: (query: string) => Promise<ProductCardModel[]>;
};
