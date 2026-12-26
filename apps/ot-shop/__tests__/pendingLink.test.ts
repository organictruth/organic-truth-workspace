import { isShopperDeepLink } from '@/linking/deepLink';
import { readCapturedLaunchUrl, resetCapturedLaunchUrl } from '@/linking/pendingLink';

const mockConsumePendingUrl = jest.fn(() => null as string | null);

jest.mock('expo-modules-core', () => ({
  requireOptionalNativeModule: () => ({
    consumePendingUrl: () => mockConsumePendingUrl(),
  }),
}));

describe('captured launch URL', () => {
  beforeEach(() => {
    mockConsumePendingUrl.mockReset();
    mockConsumePendingUrl.mockReturnValue(null);
    resetCapturedLaunchUrl();
  });

  it('keeps a product URL that native code stored before JavaScript started', () => {
    mockConsumePendingUrl.mockReturnValue(
      'shop.81841127734.app://product/botanical-soap-bar-set',
    );

    const url = readCapturedLaunchUrl();
    expect(url).toBe('shop.81841127734.app://product/botanical-soap-bar-set');
    expect(isShopperDeepLink(url)).toBe(true);
    expect(readCapturedLaunchUrl()).toBe(url);
    expect(mockConsumePendingUrl).toHaveBeenCalledTimes(1);
  });

  it('does not treat a plain launcher start as a product link', () => {
    expect(readCapturedLaunchUrl()).toBeNull();
    expect(isShopperDeepLink(readCapturedLaunchUrl())).toBe(false);
  });
});
