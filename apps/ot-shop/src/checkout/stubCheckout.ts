import type { CheckoutAdapter } from '@/checkout/types';

export function createStubCheckoutAdapter(): CheckoutAdapter {
  return {
    preload() {},
    async present() {
      throw new Error('Checkout Sheet Kit is scheduled for a later week.');
    },
  };
}
