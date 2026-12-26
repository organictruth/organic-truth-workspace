declare module '@shopify/checkout-sheet-kit' {
  import type { ComponentType, ReactNode } from 'react';
  import type { EmitterSubscription } from 'react-native';

  export class ShopifyCheckoutSheet {
    constructor(configuration?: { preloading?: boolean });
    present(checkoutUrl: string): void;
    preload(checkoutUrl: string): void;
    addEventListener(
      event: 'close' | 'completed' | 'error',
      callback: (event?: { message?: string }) => void,
    ): EmitterSubscription | undefined;
  }

  export function ShopifyCheckoutSheetProvider(props: {
    children: ReactNode;
    configuration?: Record<string, unknown>;
  }): ReactNode;

  export const AcceleratedCheckoutButtons: ComponentType<{
    cartId?: string;
    wallets?: string[];
    onComplete?: () => void;
    onFail?: (error: { message?: string }) => void;
    onCancel?: () => void;
  }>;

  export enum AcceleratedCheckoutWallet {
    shopPay = 'shopPay',
    applePay = 'applePay',
  }

  export enum ApplePayContactField {
    email = 'email',
    phone = 'phone',
  }

  export type CheckoutException = { message?: string };
}
