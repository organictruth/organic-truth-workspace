import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ProductCard } from '@/components/ProductCard';
import { Text } from '@/components/Text';
import type { CollectionCardModel } from '@/storefront/types';
import { spacing } from '@/theme/tokens';

type Props = {
  collection: CollectionCardModel;
};

export function CollectionRail({ collection }: Props) {
  if (collection.products.length === 0) {
    return null;
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text variant="heading" numberOfLines={2} style={styles.title}>
          {collection.title}
        </Text>
        <Link href={`/collection/${collection.handle}`} asChild>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={`See all ${collection.title}`}
            testID="see-all"
            style={styles.seeAll}
          >
            <Text variant="caption" tone="copper">
              See all
            </Text>
          </Pressable>
        </Link>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.rail}
      >
        {collection.products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.lg,
  },
  header: {
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
  },
  seeAll: {
    minHeight: 44,
    justifyContent: 'center',
  },
  rail: {
    paddingHorizontal: spacing.lg,
    gap: spacing.lg,
  },
});
