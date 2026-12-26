import {
  ApplePayContactField,
  ShopifyCheckoutSheetProvider,
} from '@shopify/checkout-sheet-kit';
import type { ReactNode } from 'react';

import { useAuth } from '@/auth/AuthProvider';
import { env, isFreeAppleTeam, SHOPIFY_STORE_DOMAIN } from '@/config/env';

export function CheckoutProvider({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const configuration: Record<string, unknown> = env.storefrontToken
    ? {
        preloading: true,
        acceleratedCheckouts: {
          storefrontDomain: env.storeDomain || SHOPIFY_STORE_DOMAIN,
          storefrontAccessToken: env.storefrontToken,
          customer: auth.session ? { accessToken: auth.session.accessToken } : undefined,
          wallets:
            env.applePayMerchantId && !isFreeAppleTeam()
              ? {
                  applePay: {
                    merchantIdentifier: env.applePayMerchantId,
                    contactFields: [
                      ApplePayContactField.email,
                      ApplePayContactField.phone,
                    ],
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
