import { Link } from 'expo-router';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';

import { CatalogImage } from '@/components/CatalogImage';
import { HeroScrim } from '@/components/HeroScrim';
import { Text } from '@/components/Text';
import type { CollectionCardModel } from '@/storefront/types';
import { colors, spacing } from '@/theme/tokens';

type Props = {
  collections: CollectionCardModel[];
};

export function CategoryTiles({ collections }: Props) {
  const { width } = useWindowDimensions();
  const tileWidth = Math.floor((Math.min(width, 720) - spacing.lg * 2 - spacing.sm) / 2);
  const tiles = collections.filter((collection) => collection.products.length > 0);
  if (tiles.length === 0) {
    return null;
  }

  return (
    <View style={styles.wrap}>
      <Text variant="heading" style={styles.heading}>
        Shop by collection
      </Text>
      <View style={styles.grid}>
        {tiles.map((collection) => (
          <Link key={collection.id} href={`/collection/${collection.handle}`} asChild>
            <Pressable
              accessibilityRole="link"
              accessibilityLabel={collection.title}
              style={StyleSheet.flatten([
                styles.tile,
                { width: tileWidth, height: tileWidth * (4 / 3) },
              ])}
            >
              <CatalogImage
                image={collection.image ?? collection.products[0]?.image ?? null}
                style={styles.image}
              />
              <HeroScrim top={false} />
              <View style={styles.labelWrap}>
                <Text
                  variant="heading"
                  tone="ivory"
                  numberOfLines={2}
                  style={styles.label}
                >
                  {collection.title}
                </Text>
              </View>
            </Pressable>
          </Link>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  heading: {
    paddingHorizontal: 0,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tile: {
    width: '48.5%',
    aspectRatio: 3 / 4,
    overflow: 'hidden',
    backgroundColor: colors.linen,
  },
  image: {
    ...StyleSheet.absoluteFill,
  },
  labelWrap: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'flex-end',
    padding: spacing.md,
    backgroundColor: 'transparent',
  },
  label: {
    textAlign: 'center',
  },
});
