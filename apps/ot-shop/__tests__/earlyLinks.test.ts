import {
  createEarlyLinkBuffer,
  markDeepLinkHandled,
  nextDeepLinkHref,
  routeFromDeepLink,
} from '@/linking/earlyLinks';
import { isShopperDeepLink } from '@/linking/deepLink';

const productUrl = 'shop.81841127734.app://product/botanical-soap-bar-set';
const callbackUrl = 'shop.81841127734.app://callback?code=abc';

describe('early deep links', () => {
  it('holds a link that arrives before the router is ready', () => {
    const buffer = createEarlyLinkBuffer();
    buffer.receive(productUrl);
    expect(buffer.pending()).toEqual([productUrl]);

    const replayed: string[] = [];
    buffer.markReady((url) => replayed.push(url));
    expect(replayed).toEqual([productUrl]);
    expect(buffer.pending()).toEqual([]);
  });

  it('maps a product link to the product route', () => {
    expect(routeFromDeepLink(productUrl)).toBe('/product/botanical-soap-bar-set');
  });

  it('does not route a sign-in callback', () => {
    expect(routeFromDeepLink(callbackUrl)).toBeNull();
    expect(isShopperDeepLink(callbackUrl)).toBe(false);
    expect(nextDeepLinkHref(callbackUrl, '/', new Set())).toBeNull();
  });

  it('retries a product link until the route changes', () => {
    const handled = new Set<string>();
    expect(nextDeepLinkHref(productUrl, '/', handled)).toBe(
      '/product/botanical-soap-bar-set',
    );
    expect(handled.has(productUrl)).toBe(false);
    expect(markDeepLinkHandled(productUrl, '/', handled)).toBe(false);
    expect(nextDeepLinkHref(productUrl, '/', handled)).toBe(
      '/product/botanical-soap-bar-set',
    );

    expect(
      markDeepLinkHandled(productUrl, '/product/botanical-soap-bar-set', handled),
    ).toBe(true);
    expect(nextDeepLinkHref(productUrl, '/product/botanical-soap-bar-set', handled)).toBe(
      null,
    );
  });
});
