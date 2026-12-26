import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';
import { formatPrice } from '@/money/formatPrice';
import type { Money } from '@/storefront/types';
import { spacing } from '@/theme/tokens';

type Props = {
  price: Money;
  compareAtPrice?: Money | null;
};

export function Price({ price, compareAtPrice }: Props) {
  const onSale = Boolean(compareAtPrice);
  return (
    <View style={styles.row}>
      <Text variant="price">{formatPrice(price.amount, price.currencyCode)}</Text>
      {compareAtPrice ? (
        <Text variant="price" tone="muted" style={styles.compare}>
          {formatPrice(compareAtPrice.amount, compareAtPrice.currencyCode)}
        </Text>
      ) : null}
      {onSale ? (
        <Text variant="caption" tone="copper">
          Sale
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  compare: {
    textDecorationLine: 'line-through',
  },
});
