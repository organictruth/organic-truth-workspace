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
  availableForSale: boolean;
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
  barcode: string | null;
  sku: string | null;
  quantityRule: { minimum: number; maximum: number | null; increment: number };
};

export type ProductDetail = ProductCardModel & {
  description: string;
  descriptionHtml: string;
  availableForSale: boolean;
  images: ImageAsset[];
  options: ProductOption[];
  variants: ProductVariant[];
  recommendations: ProductCardModel[];
};

export type CatalogFilterValue = {
  id: string;
  label: string;
  count: number;
  input: string;
};

export type CatalogFilter = {
  id: string;
  label: string;
  type: string;
  values: CatalogFilterValue[];
};

export type PageInfo = {
  hasNextPage: boolean;
  endCursor: string | null;
};

export type CollectionDetail = {
  id: string;
  handle: string;
  title: string;
  description: string;
  image: ImageAsset | null;
  products: ProductCardModel[];
  filters: CatalogFilter[];
  pageInfo: PageInfo;
};

export type ShopHome = {
  collections: CollectionCardModel[];
  newArrivals: ProductCardModel[];
};

export type ProductLookup =
  | { status: 'available'; product: ProductDetail }
  | { status: 'web-only'; handle: string; title: string; storeUrl: string }
  | { status: 'missing' };

export type CollectionSort =
  'featured' | 'price-asc' | 'price-desc' | 'newest' | 'best-selling';

export type SearchSort = 'relevance' | 'price-asc' | 'price-desc';

export type ProductFilterInput = Record<string, unknown>;

export type CollectionBrowseOptions = {
  after?: string | null;
  sort?: CollectionSort;
  filters?: ProductFilterInput[];
};

export type SearchBrowseOptions = {
  after?: string | null;
  sort?: SearchSort;
  filters?: ProductFilterInput[];
};

export type SearchPage = {
  products: ProductCardModel[];
  filters: CatalogFilter[];
  pageInfo: PageInfo;
};

export type PredictiveSearchResult = {
  queries: string[];
  products: ProductCardModel[];
};

export type BarcodeLookup =
  | { status: 'available'; handle: string; title: string }
  | { status: 'web-only'; handle: string; title: string; storeUrl: string }
  | { status: 'missing'; code: string };

export type StorefrontClient = {
  mode: 'mock' | 'live';
  getShopHome: () => Promise<ShopHome>;
  getCollection: (
    handle: string,
    options?: CollectionBrowseOptions,
  ) => Promise<CollectionDetail | null>;
  getProduct: (handle: string) => Promise<ProductLookup>;
  search: (query: string, options?: SearchBrowseOptions) => Promise<SearchPage>;
  predictiveSearch: (query: string) => Promise<PredictiveSearchResult>;
  lookupBarcode: (code: string) => Promise<BarcodeLookup>;
};
