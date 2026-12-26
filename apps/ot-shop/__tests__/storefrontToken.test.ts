import {
  assertProductionEasStorefrontToken,
  warnIfStorefrontTokenMissing,
} from '@/config/storefrontToken';

describe('storefront token checks', () => {
  it('fails a production EAS build when the public token is missing', () => {
    expect(() =>
      assertProductionEasStorefrontToken({
        EAS_BUILD: 'true',
        EAS_BUILD_PROFILE: 'production',
      }),
    ).toThrow(/EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN/);
  });

  it('allows a production EAS build when the public token is set', () => {
    expect(() =>
      assertProductionEasStorefrontToken({
        EAS_BUILD: 'true',
        EAS_BUILD_PROFILE: 'production',
        EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN: 'public-token',
      }),
    ).not.toThrow();
  });

  it('does not fail local or preview builds', () => {
    expect(() => assertProductionEasStorefrontToken({})).not.toThrow();
    expect(() =>
      assertProductionEasStorefrontToken({
        EAS_BUILD: 'true',
        EAS_BUILD_PROFILE: 'preview',
      }),
    ).not.toThrow();
  });

  it('warns in development when the token is missing', () => {
    const warn = jest.fn();
    warnIfStorefrontTokenMissing('', true, warn);
    expect(warn).toHaveBeenCalledTimes(1);
    warnIfStorefrontTokenMissing('public-token', true, warn);
    warnIfStorefrontTokenMissing('', false, warn);
    expect(warn).toHaveBeenCalledTimes(1);
  });
});
