import { clampQuantity, nextQuantity } from '@/cart/quantity';
import { cartHasSoldOutLines, mapCart } from '@/cart/mapper';

describe('cart quantity and mapping', () => {
  it('clamps quantity to the variant rule', () => {
    expect(clampQuantity(0, { minimum: 1, maximum: 4, increment: 1 })).toBe(0);
    expect(clampQuantity(9, { minimum: 2, maximum: 6, increment: 2 })).toBe(6);
    expect(nextQuantity(2, -1, { minimum: 2, maximum: 6, increment: 2 })).toBe(0);
    expect(nextQuantity(2, 1, { minimum: 2, maximum: 6, increment: 2 })).toBe(4);
  });

  it('drops web-only cart lines and flags sold-out merchandise', () => {
    const cart = mapCart({
      id: 'gid://shopify/Cart/1',
      checkoutUrl: 'https://organictruth.shop/cart/c/example',
      cost: {
        subtotalAmount: { amount: '35.99', currencyCode: 'USD' },
        totalAmount: { amount: '35.99', currencyCode: 'USD' },
      },
      lines: {
        nodes: [
          {
            id: 'line-1',
            quantity: 1,
            merchandise: {
              id: 'variant-1',
              title: 'Default Title',
              availableForSale: false,
              product: {
                handle: 'botanical-soap-bar-set',
                title: 'Botanical Soap Bar Set',
                tags: ['soap'],
              },
              price: { amount: '35.99', currencyCode: 'USD' },
            },
          },
          {
            id: 'line-2',
            quantity: 1,
            merchandise: {
              id: 'variant-2',
              title: 'Default Title',
              availableForSale: true,
              product: {
                handle: 'nursing-hoodie-zip-waffle-knit',
                title: 'Nursing hoodie',
                tags: ['channel:os-only'],
              },
              price: { amount: '40.00', currencyCode: 'USD' },
            },
          },
        ],
      },
    });

    expect(cart?.lines).toHaveLength(1);
    expect(cart?.lines[0]?.productHandle).toBe('botanical-soap-bar-set');
    expect(cartHasSoldOutLines(cart)).toBe(true);
  });
});
