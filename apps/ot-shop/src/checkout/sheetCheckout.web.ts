import { Linking } from 'react-native';

import type { CheckoutAdapter, CheckoutHandlers } from '@/checkout/types';

export function createSheetCheckoutAdapter(): CheckoutAdapter {
  return {
    preload() {
      // Native checkout preload is unavailable on web.
    },
    async present(checkoutUrl: string, handlers: CheckoutHandlers = {}) {
      try {
        await Linking.openURL(checkoutUrl);
        handlers.onCanceled?.();
      } catch (error: unknown) {
        handlers.onFailed?.(
          error instanceof Error ? error.message : 'Unable to open checkout',
        );
      }
    },
  };
}
