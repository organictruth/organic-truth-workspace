import {
  excludeWebOnlyProducts,
  excludeWebOnlyQuery,
  isWebOnlyProduct,
  webOnlyStoreUrl,
} from '@/storefront/channelFilter';
import {
  mapCollectionDetail,
  mapProductLookup,
  mapSearchResults,
  mapShopHome,
} from '@/storefront/mapper';

const visible = {
  id: 'gid://shopify/Product/1',
  handle: 'linen-throw',
  title: 'Linen Throw',
  tags: ['home'],
  featuredImage: { url: 'https://cdn.example/throw.jpg', altText: 'Throw' },
  priceRange: { minVariantPrice: { amount: '68.0', currencyCode: 'USD' } },
};

const webOnly = {
  ...visible,
  id: 'gid://shopify/Product/2',
  handle: 'nursing-hoodie-zip-waffle-knit',
  title: 'Nursing Sweatshirt',
  tags: ['channel:os-only', 'nursing'],
};

describe('web-only channel guard', () => {
  it('builds a Storefront exclusion query from config', () => {
    expect(excludeWebOnlyQuery()).toBe("-tag:'channel:os-only'");
    expect(excludeWebOnlyQuery('soap')).toBe("soap -tag:'channel:os-only'");
  });

  it('detects the configured web-only tag', () => {
    expect(isWebOnlyProduct(['channel:os-only'])).toBe(true);
    expect(isWebOnlyProduct(['home'])).toBe(false);
  });

  it('drops web-only products from mapped listings', () => {
    expect(excludeWebOnlyProducts([visible, webOnly])).toEqual([visible]);

    const home = mapShopHome({
      collections: {
        nodes: [
          {
            id: 'gid://shopify/Collection/1',
            handle: 'clothes',
            title: 'Clothes',
            products: { nodes: [visible, webOnly] },
          },
        ],
      },
      products: { nodes: [webOnly, visible] },
    });
    expect(home.collections[0]?.products.map((product) => product.handle)).toEqual([
      'linen-throw',
    ]);
    expect(home.newArrivals.map((product) => product.handle)).toEqual(['linen-throw']);

    const collection = mapCollectionDetail({
      id: 'gid://shopify/Collection/1',
      handle: 'clothes',
      title: 'Clothes',
      products: { nodes: [webOnly, visible] },
    });
    expect(collection?.products).toHaveLength(1);

    expect(
      mapSearchResults([
        { __typename: 'Product', ...webOnly },
        { __typename: 'Product', ...visible },
      ]),
    ).toHaveLength(1);
  });

  it('returns a web handoff instead of a product detail', () => {
    expect(mapProductLookup(webOnly)).toEqual({
      status: 'web-only',
      handle: 'nursing-hoodie-zip-waffle-knit',
      title: 'Nursing Sweatshirt',
      storeUrl: webOnlyStoreUrl('nursing-hoodie-zip-waffle-knit'),
    });
  });
});
