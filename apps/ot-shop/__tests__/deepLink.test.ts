import { isShopperDeepLink } from '@/linking/deepLink';

describe('isShopperDeepLink', () => {
  it('detects a cold product, collection, or seasonal link', () => {
    expect(
      isShopperDeepLink('shop.81841127734.app://product/botanical-soap-bar-set'),
    ).toBe(true);
    expect(isShopperDeepLink('shop.81841127734.app://collection/gifts-under-50')).toBe(
      true,
    );
    expect(isShopperDeepLink('shop.81841127734.app://seasonal')).toBe(true);
    expect(isShopperDeepLink('/product/botanical-soap-bar-set')).toBe(true);
  });

  it('leaves a normal Shop launch alone', () => {
    expect(isShopperDeepLink(null)).toBe(false);
    expect(isShopperDeepLink('shop.81841127734.app://')).toBe(false);
    expect(isShopperDeepLink('shop.81841127734.app://callback')).toBe(false);
  });
});
