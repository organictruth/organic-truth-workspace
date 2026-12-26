import { createSheetCheckoutAdapter } from '@/checkout/sheetCheckout';
import type { CheckoutAdapter } from '@/checkout/types';

let adapter: CheckoutAdapter | null = null;

export function getCheckoutAdapter(): CheckoutAdapter {
  if (!adapter) {
    adapter = createSheetCheckoutAdapter();
  }
  return adapter;
}
