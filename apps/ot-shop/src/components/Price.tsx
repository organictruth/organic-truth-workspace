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
  return (
    <View style={styles.row}>
      <Text variant="bodySmall">{formatPrice(price.amount, price.currencyCode)}</Text>
      {compareAtPrice ? (
        <Text variant="bodySmall" tone="muted" style={styles.compare}>
          {formatPrice(compareAtPrice.amount, compareAtPrice.currencyCode)}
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
