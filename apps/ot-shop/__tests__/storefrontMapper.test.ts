import {
  mapCollectionDetail,
  mapProductCard,
  mapProductDetail,
  mapSearchResults,
  mapShopHome,
} from '@/storefront/mapper';

const productNode = {
  id: 'gid://shopify/Product/1',
  handle: 'linen-throw',
  title: 'Linen Throw',
  featuredImage: { url: 'https://cdn.example/throw.jpg', altText: 'Throw' },
  priceRange: { minVariantPrice: { amount: '68.0', currencyCode: 'USD' } },
  compareAtPriceRange: { minVariantPrice: { amount: '80.0', currencyCode: 'USD' } },
};

describe('storefront mapping', () => {
  it('maps a product card and keeps a higher compare-at price', () => {
    expect(mapProductCard(productNode)).toEqual({
      id: 'gid://shopify/Product/1',
      handle: 'linen-throw',
      title: 'Linen Throw',
      image: { url: 'https://cdn.example/throw.jpg', altText: 'Throw' },
      price: { amount: '68.0', currencyCode: 'USD' },
      compareAtPrice: { amount: '80.0', currencyCode: 'USD' },
      availableForSale: true,
    });
  });

  it('maps shop home collections and new arrivals', () => {
    const home = mapShopHome({
      collections: {
        nodes: [
          {
            id: 'gid://shopify/Collection/1',
            handle: 'home',
            title: 'Home',
            image: { url: 'https://cdn.example/home.jpg', altText: null },
            products: { nodes: [productNode] },
          },
        ],
      },
      products: { nodes: [productNode] },
    });

    expect(home.collections).toHaveLength(1);
    expect(home.collections[0]?.products[0]?.handle).toBe('linen-throw');
    expect(home.newArrivals[0]?.title).toBe('Linen Throw');
  });

  it('maps a product detail with variants', () => {
    const detail = mapProductDetail({
      ...productNode,
      description: 'A quiet throw.',
      availableForSale: true,
      images: { nodes: [productNode.featuredImage] },
      options: [{ name: 'Size', values: ['Throw'] }],
      variants: {
        nodes: [
          {
            id: 'gid://shopify/ProductVariant/1',
            title: 'Throw',
            availableForSale: true,
            selectedOptions: [{ name: 'Size', value: 'Throw' }],
            price: { amount: '68.0', currencyCode: 'USD' },
            compareAtPrice: null,
            image: productNode.featuredImage,
            barcode: '00850031326705',
            sku: 'H9-60BW-10B8',
          },
        ],
      },
    });

    expect(detail?.variants[0]?.id).toBe('gid://shopify/ProductVariant/1');
    expect(detail?.variants[0]?.barcode).toBe('00850031326705');
    expect(detail?.images).toHaveLength(1);
    expect(detail?.recommendations).toEqual([]);
  });

  it('drops empty collections and keeps products with missing images', () => {
    const home = mapShopHome({
      collections: {
        nodes: [
          {
            id: 'gid://shopify/Collection/empty',
            handle: 'empty',
            title: 'Empty',
            products: { nodes: [] },
          },
          {
            id: 'gid://shopify/Collection/1',
            handle: 'home',
            title: 'Home',
            products: {
              nodes: [
                {
                  ...productNode,
                  featuredImage: null,
                  compareAtPriceRange: {
                    minVariantPrice: { amount: '0.0', currencyCode: 'USD' },
                  },
                },
              ],
            },
          },
        ],
      },
      products: { nodes: [] },
    });

    expect(home.collections).toHaveLength(1);
    expect(home.collections[0]?.products[0]?.image).toBeNull();
    expect(home.collections[0]?.products[0]?.compareAtPrice).toBeNull();
  });

  it('maps collection details and search hits', () => {
    const collection = mapCollectionDetail({
      id: 'gid://shopify/Collection/1',
      handle: 'home',
      title: 'Home',
      description: 'Soft goods',
      image: null,
      products: { nodes: [productNode] },
    });
    expect(collection?.products).toHaveLength(1);
    expect(collection?.filters).toEqual([]);
    expect(collection?.pageInfo.hasNextPage).toBe(false);

    const results = mapSearchResults([
      { __typename: 'Product', ...productNode },
      { __typename: 'Article' },
    ]);
    expect(results).toHaveLength(1);
  });
});
