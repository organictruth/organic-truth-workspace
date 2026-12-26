import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandHeader } from '@/components/BrandHeader';
import { ProductCard } from '@/components/ProductCard';
import { Text } from '@/components/Text';
import { colors, spacing } from '@/theme/tokens';
import { useWishlist } from '@/wishlist/WishlistProvider';

export default function WishlistScreen() {
  const wishlist = useWishlist();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <BrandHeader title="Wishlist" />
      <ScrollView contentContainerStyle={styles.content}>
        <Text variant="display">Wishlist</Text>
        {wishlist.items.length === 0 ? (
          <Text variant="body" tone="muted">
            Saved pieces will appear here.
          </Text>
        ) : (
          <View style={styles.grid}>
            {wishlist.items.map((product) => (
              <ProductCard key={product.id} product={product} width={156} />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.ivory },
  content: { padding: spacing.lg, gap: spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
});
