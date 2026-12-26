import { variantMatchesCode } from '@/storefront/catalogBrowse';
import { mockCollections, mockProducts } from '@/storefront/mockData';
import type {
  CollectionBrowseOptions,
  ProductCardModel,
  ProductDetail,
  SearchBrowseOptions,
  StorefrontClient,
} from '@/storefront/types';

function toCard(product: ProductDetail): ProductCardModel {
  return {
    id: product.id,
    handle: product.handle,
    title: product.title,
    image: product.image,
    price: product.price,
    compareAtPrice: product.compareAtPrice,
    availableForSale: product.availableForSale,
  };
}

function sortCards(products: ProductCardModel[], sort?: string): ProductCardModel[] {
  const next = [...products];
  if (sort === 'price-asc') {
    next.sort((a, b) => Number(a.price.amount) - Number(b.price.amount));
  } else if (sort === 'price-desc') {
    next.sort((a, b) => Number(b.price.amount) - Number(a.price.amount));
  }
  return next;
}

export function createMockStorefrontClient(): StorefrontClient {
  return {
    mode: 'mock',
    async getShopHome() {
      return {
        collections: mockCollections
          .filter((collection) =>
            ['example-home', 'example-table', 'example-wear'].includes(collection.handle),
          )
          .map((collection) => ({
            id: collection.id,
            handle: collection.handle,
            title: collection.title,
            image: collection.image,
            products: collection.products,
          })),
        newArrivals: mockProducts.map(toCard),
      };
    },
    async getCollection(handle: string, options: CollectionBrowseOptions = {}) {
      const collection = mockCollections.find((item) => item.handle === handle);
      if (!collection) {
        return null;
      }
      return {
        ...collection,
        products: sortCards(collection.products, options.sort),
      };
    },
    async getProduct(handle: string) {
      const product = mockProducts.find((item) => item.handle === handle);
      if (!product) {
        return { status: 'missing' as const };
      }
      return {
        status: 'available' as const,
        product: {
          ...product,
          recommendations: mockProducts
            .filter((item) => item.handle !== handle)
            .slice(0, 4)
            .map(toCard),
        },
      };
    },
    async search(query: string, options: SearchBrowseOptions = {}) {
      const needle = query.trim().toLowerCase();
      const products = !needle
        ? []
        : mockProducts
            .filter(
              (product) =>
                product.title.toLowerCase().includes(needle) ||
                product.handle.toLowerCase().includes(needle),
            )
            .map(toCard);
      return {
        products: sortCards(products, options.sort),
        filters: [],
        pageInfo: { hasNextPage: false, endCursor: null },
      };
    },
    async predictiveSearch(query: string) {
      const needle = query.trim().toLowerCase();
      if (needle.length < 2) {
        return { queries: [], products: [] };
      }
      const products = mockProducts
        .filter((product) => product.title.toLowerCase().includes(needle))
        .slice(0, 4)
        .map(toCard);
      return {
        queries: products.map((product) => product.title),
        products,
      };
    },
    async lookupBarcode(code: string) {
      const match = mockProducts.find((product) =>
        product.variants.some((variant) => variantMatchesCode(variant, code)),
      );
      if (!match) {
        return { status: 'missing' as const, code };
      }
      return { status: 'available' as const, handle: match.handle, title: match.title };
    },
  };
}
