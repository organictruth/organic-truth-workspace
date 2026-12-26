import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandHeader } from '@/components/BrandHeader';
import { ProductCard } from '@/components/ProductCard';
import { Text } from '@/components/Text';
import { useTabContentInset } from '@/layout/useTabContentInset';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';
import { useWishlist } from '@/wishlist/WishlistProvider';

export default function WishlistScreen() {
  const wishlist = useWishlist();
  const theme = useTheme();
  const tabInset = useTabContentInset();

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: theme.background }]}
      edges={['top']}
    >
      <BrandHeader title="Wishlist" />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: tabInset }]}
      >
        <Text variant="title">Wishlist</Text>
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
  safe: { flex: 1 },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
});
