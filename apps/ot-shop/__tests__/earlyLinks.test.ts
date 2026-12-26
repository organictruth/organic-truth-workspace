import {
  createEarlyLinkBuffer,
  hrefsToOpen,
  routeFromDeepLink,
} from '@/linking/earlyLinks';

describe('early deep links', () => {
  it('holds a link that arrives before the router is ready', () => {
    const buffer = createEarlyLinkBuffer();
    buffer.receive('shop.81841127734.app://product/botanical-soap-bar-set');
    expect(buffer.pending()).toEqual([
      'shop.81841127734.app://product/botanical-soap-bar-set',
    ]);

    const replayed: string[] = [];
    buffer.markReady((url) => replayed.push(url));
    expect(replayed).toEqual(['shop.81841127734.app://product/botanical-soap-bar-set']);
    expect(buffer.pending()).toEqual([]);
  });

  it('maps a product link to the product route', () => {
    expect(
      routeFromDeepLink('shop.81841127734.app://product/botanical-soap-bar-set'),
    ).toBe('/product/botanical-soap-bar-set');
  });

  it('opens a launch link once, even if the router is still on Shop', () => {
    const handled = new Set<string>();
    const url = 'shop.81841127734.app://product/botanical-soap-bar-set';
    expect(hrefsToOpen([url, url], '/', handled)).toEqual([
      '/product/botanical-soap-bar-set',
    ]);
    expect(hrefsToOpen([url], '/', handled)).toEqual([]);
  });
});
