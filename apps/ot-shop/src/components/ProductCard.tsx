import { Link } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { CatalogImage } from '@/components/CatalogImage';
import { Price } from '@/components/Price';
import { Text } from '@/components/Text';
import { WishlistHeart } from '@/components/WishlistHeart';
import type { ProductCardModel } from '@/storefront/types';
import { spacing } from '@/theme/tokens';
import { useReduceMotion } from '@/theme/useReduceMotion';

type Props = {
  product: ProductCardModel;
  width?: number | `${number}%`;
};

export function ProductCard({ product, width = 168 }: Props) {
  const reduceMotion = useReduceMotion();

  return (
    <View style={[styles.card, { width }]}>
      <View>
        <Link href={`/product/${product.handle}`} asChild>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={product.title}
            style={({ pressed }) => [pressed && !reduceMotion ? styles.pressed : null]}
          >
            <CatalogImage image={product.image} style={styles.image} />
            <Text variant="bodySmall" style={styles.title} numberOfLines={2}>
              {product.title}
            </Text>
            <Price price={product.price} compareAtPrice={product.compareAtPrice} />
            {!product.availableForSale ? (
              <Text variant="caption" tone="muted">
                Sold out
              </Text>
            ) : null}
          </Pressable>
        </Link>
        <WishlistHeart product={product} overlay />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
  },
  image: {
    width: '100%',
    aspectRatio: 4 / 5,
    marginBottom: spacing.sm,
  },
  title: {
    minHeight: 40,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
});
