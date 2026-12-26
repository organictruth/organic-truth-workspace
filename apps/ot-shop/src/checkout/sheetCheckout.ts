import { ShopifyCheckoutSheet } from '@shopify/checkout-sheet-kit';

import type { CheckoutAdapter, CheckoutHandlers } from '@/checkout/types';

let sheet: ShopifyCheckoutSheet | null = null;

function getSheet(): ShopifyCheckoutSheet {
  if (!sheet) {
    sheet = new ShopifyCheckoutSheet({ preloading: true });
  }
  return sheet;
}

export function createSheetCheckoutAdapter(): CheckoutAdapter {
  return {
    preload(checkoutUrl: string) {
      if (!checkoutUrl) {
        return;
      }
      getSheet().preload(checkoutUrl);
    },
    async present(checkoutUrl: string, handlers: CheckoutHandlers = {}) {
      const checkout = getSheet();
      const close = checkout.addEventListener('close', () => {
        handlers.onCanceled?.();
        close?.remove();
        completed?.remove();
        error?.remove();
      });
      const completed = checkout.addEventListener('completed', () => {
        handlers.onCompleted?.();
        close?.remove();
        completed?.remove();
        error?.remove();
      });
      const error = checkout.addEventListener('error', (event) => {
        handlers.onFailed?.(event?.message || 'Checkout failed');
        close?.remove();
        completed?.remove();
        error?.remove();
      });
      checkout.present(checkoutUrl);
    },
  };
}
