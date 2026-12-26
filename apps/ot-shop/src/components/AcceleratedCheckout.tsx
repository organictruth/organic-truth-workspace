import { Platform, StyleSheet, View } from 'react-native';
import {
  AcceleratedCheckoutButtons,
  AcceleratedCheckoutWallet,
} from '@shopify/checkout-sheet-kit';

import { Text } from '@/components/Text';
import { canShowAcceleratedCheckoutButtons } from '@/checkout/acceleratedCheckout';
import { env, isFreeAppleTeam } from '@/config/env';
import { spacing } from '@/theme/tokens';

type Props = {
  cartId: string | null;
  onCompleted: () => void;
  onFailed: (message: string) => void;
};

export function AcceleratedCheckout({ cartId, onCompleted, onFailed }: Props) {
  if (!canShowAcceleratedCheckoutButtons(Platform.OS, isFreeAppleTeam()) || !cartId) {
    return null;
  }
  if (!env.storefrontToken) {
    return (
      <Text variant="bodySmall" tone="muted">
        Shop Pay and Apple Pay buttons need the Storefront token. Checkout still works.
      </Text>
    );
  }

  const wallets = env.applePayMerchantId
    ? [AcceleratedCheckoutWallet.shopPay, AcceleratedCheckoutWallet.applePay]
    : [AcceleratedCheckoutWallet.shopPay];

  return (
    <View style={styles.wrap} testID="accelerated-checkout">
      <AcceleratedCheckoutButtons
        cartId={cartId}
        wallets={wallets}
        onComplete={() => onCompleted()}
        onFail={(error) => onFailed(error.message || 'Accelerated checkout failed')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm, minHeight: 48 },
});
