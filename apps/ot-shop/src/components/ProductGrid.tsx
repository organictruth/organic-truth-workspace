import { StyleSheet, View, useWindowDimensions, PixelRatio } from 'react-native';

import { ProductCard } from '@/components/ProductCard';
import { productCardWidth } from '@/layout/productGrid';
import type { ProductCardModel } from '@/storefront/types';
import { spacing } from '@/theme/tokens';

type Props = {
  products: ProductCardModel[];
};

export function ProductGrid({ products }: Props) {
  const { width } = useWindowDimensions();
  const fontScale = PixelRatio.getFontScale();
  const cardWidth = productCardWidth(width, fontScale);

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
    gap: spacing.md,
  },
});
