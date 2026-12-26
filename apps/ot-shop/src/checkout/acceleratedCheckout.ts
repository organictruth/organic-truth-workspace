import { Platform } from 'react-native';

export type AcceleratedCheckoutPlatform = 'ios' | 'android' | 'web' | string;

/**
 * Shop Pay and Apple Pay one-tap buttons are available on iOS only.
 * Android payment stays inside the Checkout Sheet.
 */
export function canShowAcceleratedCheckoutButtons(
  platform: AcceleratedCheckoutPlatform = Platform.OS,
  freeAppleTeam = false,
): boolean {
  return platform === 'ios' && !freeAppleTeam;
}

export function checkoutPaymentPath(
  platform: AcceleratedCheckoutPlatform = Platform.OS,
): 'ios-accelerated-or-sheet' | 'android-checkout-sheet' | 'web-checkout' {
  switch (platform) {
    case 'ios':
      return 'ios-accelerated-or-sheet';
    case 'android':
      return 'android-checkout-sheet';
    case 'web':
      return 'web-checkout';
    default:
      return 'web-checkout';
  }
}
