import { Linking } from 'react-native';

import type { CheckoutAdapter, CheckoutHandlers } from '@/checkout/types';
import { shopperMessage } from '@/errors/shopperMessage';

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
        handlers.onFailed?.(shopperMessage(error, 'Unable to open checkout'));
      }
    },
  };
}
