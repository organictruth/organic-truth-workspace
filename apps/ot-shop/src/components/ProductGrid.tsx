import { FlatList, StyleSheet } from 'react-native';

import { ProductCard } from '@/components/ProductCard';
import type { ProductCardModel } from '@/storefront/types';
import { spacing } from '@/theme/tokens';

type Props = {
  products: ProductCardModel[];
};

export function ProductGrid({ products }: Props) {
  return (
    <FlatList
      data={products}
      keyExtractor={(item) => item.id}
      numColumns={2}
      scrollEnabled={false}
      initialNumToRender={6}
      windowSize={5}
      columnWrapperStyle={styles.row}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => <ProductCard product={item} width={156} />}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.md,
  },
  row: {
    gap: spacing.md,
  },
});
