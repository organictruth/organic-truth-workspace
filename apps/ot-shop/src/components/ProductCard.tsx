import { Link } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { CatalogImage } from '@/components/CatalogImage';
import { Price } from '@/components/Price';
import { Text } from '@/components/Text';
import type { ProductCardModel } from '@/storefront/types';
import { spacing } from '@/theme/tokens';
import { useWishlist } from '@/wishlist/WishlistProvider';

type Props = {
  product: ProductCardModel;
  width?: number;
};

export function ProductCard({ product, width = 168 }: Props) {
  const wishlist = useWishlist();
  const saved = wishlist.has(product.id);

  return (
    <View style={[styles.card, { width }]}>
      <Link href={`/product/${product.handle}`} asChild>
        <Pressable accessibilityRole="link" accessibilityLabel={product.title}>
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
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={saved ? 'Remove from wishlist' : 'Save to wishlist'}
        onPress={() => wishlist.toggle(product)}
        style={styles.wish}
      >
        <Text variant="caption" tone={saved ? 'copper' : 'muted'}>
          {saved ? 'Saved' : 'Save'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.xs,
  },
  image: {
    width: '100%',
    aspectRatio: 4 / 5,
    marginBottom: spacing.xs,
  },
  title: {
    minHeight: 40,
  },
  wish: {
    minHeight: 44,
    justifyContent: 'center',
  },
});
