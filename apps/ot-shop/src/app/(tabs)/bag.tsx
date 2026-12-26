import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useBag } from '@/bag/BagProvider';
import { AcceleratedCheckout } from '@/components/AcceleratedCheckout';
import { BrandHeader } from '@/components/BrandHeader';
import { Button } from '@/components/Button';
import { CatalogImage } from '@/components/CatalogImage';
import { Price } from '@/components/Price';
import { Text } from '@/components/Text';
import { formatPrice } from '@/money/formatPrice';
import { useTabContentInset } from '@/layout/useTabContentInset';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing, touchTarget } from '@/theme/tokens';

export default function BagScreen() {
  const bag = useBag();
  const theme = useTheme();
  const tabInset = useTabContentInset();
  const [discount, setDiscount] = useState('');
  const [walletError, setWalletError] = useState<string | null>(null);

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: theme.background }]}
      edges={['top']}
      testID="bag-screen"
    >
      <BrandHeader title="Bag" />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: tabInset }]}
      >
        <Text variant="title">Bag</Text>
        {bag.loading ? (
          <Text variant="body" tone="muted">
            Loading bag…
          </Text>
        ) : null}
        {bag.error ? (
          <View style={styles.block}>
            <Text variant="body" tone="muted">
              {bag.error}
            </Text>
            <Button label="Retry" onPress={() => void bag.retry()} />
          </View>
        ) : null}
        {!bag.loading && bag.lines.length === 0 ? (
          <Text variant="body" tone="muted">
            Your bag is empty.
          </Text>
        ) : (
          bag.lines.map((line) => (
            <View key={line.id} style={styles.line}>
              <CatalogImage image={line.image} style={styles.thumb} />
              <View style={styles.meta}>
                <Text variant="body">{line.title}</Text>
                <Text variant="bodySmall" tone="muted">
                  {line.variantTitle === 'Default Title'
                    ? `Qty ${line.quantity}`
                    : `${line.variantTitle} · Qty ${line.quantity}`}
                </Text>
                {!line.availableForSale ? (
                  <Text variant="bodySmall" tone="copper">
                    Sold out
                  </Text>
                ) : null}
                <Price price={line.price} />
                <View style={styles.stepper}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Decrease quantity of ${line.title}`}
                    onPress={() => void bag.changeQuantity(line.id, -1)}
                    style={[styles.step, { borderColor: theme.border }]}
                  >
                    <Text variant="body">−</Text>
                  </Pressable>
                  <Text variant="body">{line.quantity}</Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Increase quantity of ${line.title}`}
                    onPress={() => void bag.changeQuantity(line.id, 1)}
                    style={[styles.step, { borderColor: theme.border }]}
                  >
                    <Text variant="body">+</Text>
                  </Pressable>
                </View>
                <Button
                  label="Remove"
                  variant="ghost"
                  onPress={() => void bag.removeItem(line.id)}
                />
              </View>
            </View>
          ))
        )}

        {bag.lines.length > 0 ? (
          <View style={styles.block}>
            <TextInput
              value={discount}
              onChangeText={setDiscount}
              placeholder="Discount code"
              placeholderTextColor={theme.textMuted}
              accessibilityLabel="Discount code"
              testID="discount-code"
              autoCapitalize="characters"
              style={[
                styles.input,
                { color: theme.text, backgroundColor: theme.surface },
              ]}
            />
            <Button
              label="Apply code"
              variant="secondary"
              onPress={() => void bag.applyDiscount(discount)}
            />
            {bag.cart?.discountCodes.map((item) => (
              <Text key={item.code} variant="bodySmall" tone="muted">
                {item.code}: {item.applicable ? 'applied' : 'not applicable'}
              </Text>
            ))}
            {bag.cart ? (
              <>
                <Text variant="body">
                  Subtotal{' '}
                  {formatPrice(bag.cart.subtotal.amount, bag.cart.subtotal.currencyCode)}
                </Text>
                <Text variant="bodySmall" tone="muted">
                  Estimated taxes and shipping are calculated at checkout.
                </Text>
              </>
            ) : null}
            {bag.cart?.warnings.map((warning) => (
              <Text key={warning} variant="bodySmall" tone="muted">
                {warning}
              </Text>
            ))}
            <AcceleratedCheckout
              cartId={bag.cart?.id ?? null}
              onCompleted={() => void bag.clearBag()}
              onFailed={setWalletError}
            />
            {walletError ? (
              <Text variant="bodySmall" tone="muted">
                {walletError}
              </Text>
            ) : null}
            {bag.checkoutError ? (
              <View style={styles.block} testID="checkout-error">
                <Text variant="body" tone="muted">
                  {bag.checkoutError}
                </Text>
                <Button label="Retry checkout" onPress={() => void bag.checkout()} />
              </View>
            ) : null}
            <Button
              label="Checkout"
              testID="checkout-button"
              disabled={bag.lines.some((line) => !line.availableForSale)}
              onPress={() => void bag.checkout()}
            />
            <Text variant="caption" tone="muted">
              Guest checkout is available. You can sign in later.
            </Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flex: 1 },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  line: { flexDirection: 'row', gap: spacing.md },
  thumb: { width: 88, height: 110 },
  meta: { flex: 1, gap: spacing.xs },
  block: { gap: spacing.sm },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  step: {
    minHeight: touchTarget,
    minWidth: touchTarget,
    borderWidth: 1,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    minHeight: 48,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
  },
});
