import { isShopperDeepLink } from '@/linking/deepLink';
import {
  clearCapturedLaunchUrl,
  hasPendingShopperLink,
  readCapturedLaunchUrl,
} from '@/linking/pendingLink';

const mockPeekPendingUrl = jest.fn(() => null as string | null);
const mockClearPendingUrl = jest.fn();

jest.mock('expo-modules-core', () => ({
  requireOptionalNativeModule: () => ({
    peekPendingUrl: () => mockPeekPendingUrl(),
    clearPendingUrl: () => mockClearPendingUrl(),
  }),
}));

describe('captured launch URL', () => {
  beforeEach(() => {
    mockPeekPendingUrl.mockReset();
    mockClearPendingUrl.mockReset();
    mockPeekPendingUrl.mockReturnValue(null);
  });

  it('keeps a product URL that native code stored before JavaScript started', () => {
    mockPeekPendingUrl.mockReturnValue(
      'shop.81841127734.app://product/botanical-soap-bar-set',
    );

    const url = readCapturedLaunchUrl();
    expect(url).toBe('shop.81841127734.app://product/botanical-soap-bar-set');
    expect(isShopperDeepLink(url)).toBe(true);
    expect(hasPendingShopperLink()).toBe(true);
  });

  it('ignores a sign-in callback so it cannot hide the shop or replace a product link', () => {
    mockPeekPendingUrl.mockReturnValue('shop.81841127734.app://callback?code=abc');
    expect(readCapturedLaunchUrl()).toBeNull();
    expect(hasPendingShopperLink()).toBe(false);
  });

  it('does not treat a plain launcher start as a product link', () => {
    expect(readCapturedLaunchUrl()).toBeNull();
    expect(hasPendingShopperLink()).toBe(false);
  });

  it('clears the native holder after the product route is showing', () => {
    clearCapturedLaunchUrl();
    expect(mockClearPendingUrl).toHaveBeenCalledTimes(1);
  });
});
