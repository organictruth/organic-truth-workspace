import { shopifyImageWidth } from '@/catalog/shopifyImage';

describe('shopifyImageWidth', () => {
  it('requests a width-matched Shopify CDN variant', () => {
    expect(
      shopifyImageWidth('https://cdn.shopify.com/s/files/1/hero.jpg?v=1', 1206),
    ).toBe('https://cdn.shopify.com/s/files/1/hero.jpg?v=1&width=1206');
  });

  it('leaves non-Shopify URLs unchanged', () => {
    expect(shopifyImageWidth('https://example.com/hero.jpg', 800)).toBe(
      'https://example.com/hero.jpg',
    );
  });
});
