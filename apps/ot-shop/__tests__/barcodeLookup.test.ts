import {
  mapBarcodeLookup,
  mapPredictiveSearch,
  mapProductDetail,
} from '@/storefront/mapper';

const visible = {
  id: 'gid://shopify/Product/1',
  handle: 'botanical-soap-bar-set',
  title: 'Botanical Soap Bar Set',
  tags: ['soap'],
  variants: {
    nodes: [{ id: 'v1', barcode: '00850031326705', sku: 'H9-60BW-10B8' }],
  },
};

const webOnly = {
  id: 'gid://shopify/Product/2',
  handle: 'sunflower-watercolor-press-on-nails',
  title: 'Sunflower Press-On Nails',
  tags: ['channel:os-only'],
  variants: {
    nodes: [{ id: 'v2', barcode: '655469001039', sku: 'BJV006' }],
  },
};

describe('barcode and recommendation mapping', () => {
  it('opens an available product when the barcode or SKU matches', () => {
    expect(mapBarcodeLookup([visible], '00850031326705')).toEqual({
      status: 'available',
      handle: 'botanical-soap-bar-set',
      title: 'Botanical Soap Bar Set',
    });
    expect(mapBarcodeLookup([visible], 'H9-60BW-10B8').status).toBe('available');
  });

  it('hands web-only barcode matches to organictruth.shop', () => {
    expect(mapBarcodeLookup([webOnly], '655469001039')).toEqual({
      status: 'web-only',
      handle: 'sunflower-watercolor-press-on-nails',
      title: 'Sunflower Press-On Nails',
      storeUrl: 'https://organictruth.shop/products/sunflower-watercolor-press-on-nails',
    });
  });

  it('returns a missing result when no variant matches', () => {
    expect(mapBarcodeLookup([visible], '000')).toEqual({
      status: 'missing',
      code: '000',
    });
  });

  it('drops web-only products from predictive search and recommendations', () => {
    const predictive = mapPredictiveSearch({
      queries: [{ text: 'soap' }],
      products: [
        {
          id: visible.id,
          handle: visible.handle,
          title: visible.title,
          tags: visible.tags,
          featuredImage: null,
          priceRange: { minVariantPrice: { amount: '18.0', currencyCode: 'USD' } },
        },
        {
          id: webOnly.id,
          handle: webOnly.handle,
          title: webOnly.title,
          tags: webOnly.tags,
          featuredImage: null,
          priceRange: { minVariantPrice: { amount: '12.0', currencyCode: 'USD' } },
        },
      ],
    });
    expect(predictive.products.map((product) => product.handle)).toEqual([
      'botanical-soap-bar-set',
    ]);

    const detail = mapProductDetail(
      {
        id: visible.id,
        handle: visible.handle,
        title: visible.title,
        tags: visible.tags,
        description: 'Soap',
        descriptionHtml: '<p>Soap</p>',
        availableForSale: true,
        featuredImage: null,
        priceRange: { minVariantPrice: { amount: '18.0', currencyCode: 'USD' } },
        images: { nodes: [] },
        options: [],
        variants: { nodes: [] },
      },
      [
        {
          id: webOnly.id,
          handle: webOnly.handle,
          title: webOnly.title,
          tags: webOnly.tags,
          featuredImage: null,
          priceRange: { minVariantPrice: { amount: '12.0', currencyCode: 'USD' } },
        },
      ],
    );
    expect(detail?.recommendations).toEqual([]);
    expect(detail?.descriptionHtml).toBe('<p>Soap</p>');
  });
});
