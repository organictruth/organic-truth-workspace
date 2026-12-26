import { StyleSheet, View, useWindowDimensions, PixelRatio } from 'react-native';

import { ProductCard } from '@/components/ProductCard';
import { productColumnCount } from '@/layout/productGrid';
import type { ProductCardModel } from '@/storefront/types';
import { spacing } from '@/theme/tokens';

type Props = {
  products: ProductCardModel[];
};

export function ProductGrid({ products }: Props) {
  const { width } = useWindowDimensions();
  const fontScale = PixelRatio.getFontScale();
  const columns = productColumnCount(width, fontScale);
  const cardWidth = columns === 1 ? '100%' : columns === 2 ? '48%' : '31%';

  return (
    <View style={styles.grid}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} width={cardWidth} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.lg,
  },
});
