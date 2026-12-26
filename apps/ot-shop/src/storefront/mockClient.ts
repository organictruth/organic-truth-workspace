import { mockCollections, mockProducts } from '@/storefront/mockData';
import type { StorefrontClient } from '@/storefront/types';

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
        newArrivals: mockProducts.map((product) => ({
          id: product.id,
          handle: product.handle,
          title: product.title,
          image: product.image,
          price: product.price,
          compareAtPrice: product.compareAtPrice,
        })),
      };
    },
    async getCollection(handle: string) {
      return mockCollections.find((collection) => collection.handle === handle) ?? null;
    },
    async getProduct(handle: string) {
      const product = mockProducts.find((item) => item.handle === handle);
      return product
        ? { status: 'available' as const, product }
        : { status: 'missing' as const };
    },
    async search(query: string) {
      const needle = query.trim().toLowerCase();
      if (!needle) {
        return [];
      }
      return mockProducts
        .filter(
          (product) =>
            product.title.toLowerCase().includes(needle) ||
            product.handle.toLowerCase().includes(needle),
        )
        .map((product) => ({
          id: product.id,
          handle: product.handle,
          title: product.title,
          image: product.image,
          price: product.price,
          compareAtPrice: product.compareAtPrice,
        }));
    },
  };
}
