import {
  ApplePayContactField,
  ShopifyCheckoutSheetProvider,
} from '@shopify/checkout-sheet-kit';
import type { ReactNode } from 'react';

import { env, SHOPIFY_STORE_DOMAIN } from '@/config/env';

export function CheckoutProvider({ children }: { children: ReactNode }) {
  const configuration: Record<string, unknown> = env.storefrontToken
    ? {
        preloading: true,
        acceleratedCheckouts: {
          storefrontDomain: env.storeDomain || SHOPIFY_STORE_DOMAIN,
          storefrontAccessToken: env.storefrontToken,
          wallets: env.applePayMerchantId
            ? {
                applePay: {
                  merchantIdentifier: env.applePayMerchantId,
                  contactFields: [ApplePayContactField.email, ApplePayContactField.phone],
                },
              }
            : undefined,
        },
      }
    : { preloading: true };

  return (
    <ShopifyCheckoutSheetProvider configuration={configuration}>
      {children}
    </ShopifyCheckoutSheetProvider>
  );
}
