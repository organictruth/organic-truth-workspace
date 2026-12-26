import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';

import { HeroScrim } from '@/components/HeroScrim';
import { Text } from '@/components/Text';
import { heroAsset } from '@/heroes/assets';
import { displayText } from '@/remoteConfig/safeText';
import type { EditorialTileConfig } from '@/remoteConfig/types';
import { isDateInWindow } from '@/seasonal/resolveSeasonalTab';
import { heroScrimTextColor } from '@/theme/heroScrim';
import { colors, spacing } from '@/theme/tokens';

type Props = {
  tiles: EditorialTileConfig[];
  now?: Date;
};

export function EditorialTiles({ tiles, now = new Date() }: Props) {
  const { width } = useWindowDimensions();
  const wide = width >= 768;
  const tileWidth = Math.floor((Math.min(width, 720) - spacing.lg * 2 - spacing.sm) / 2);
  const visible = tiles.filter((tile) => isDateInWindow(now, tile.start, tile.end));
  if (visible.length === 0) {
    return null;
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.grid}>
        {visible.map((tile) => {
          const href = tile.productHandle
            ? `/product/${tile.productHandle}`
            : `/collection/${tile.collectionHandle}`;
          const scrim = wide
            ? (tile.scrimLandscape ?? tile.scrim ?? 'dark')
            : (tile.scrim ?? 'dark');
          const source = heroAsset(
            wide ? tile.imageKeyLandscape || tile.imageKey : tile.imageKey,
          );
          const textColor = heroScrimTextColor(scrim);
          return (
            <Link key={tile.id} href={href as '/'} asChild>
              <Pressable
                accessibilityRole="link"
                accessibilityLabel={tile.alt}
                style={StyleSheet.flatten([
                  styles.tile,
                  { width: tileWidth, height: tileWidth * (4 / 3) },
                ])}
              >
                {source ? (
                  <Image
                    source={source}
                    style={styles.image}
                    contentFit="cover"
                    accessibilityLabel={tile.alt}
                  />
                ) : null}
                <HeroScrim tone={scrim} top={false} />
                <View style={styles.labelWrap}>
                  <Text
                    variant="heading"
                    tone={scrim === 'light' ? 'espresso' : 'ivory'}
                    numberOfLines={2}
                    style={[styles.label, { color: textColor }]}
                  >
                    {displayText(tile.headline)}
                  </Text>
                </View>
              </Pressable>
            </Link>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: spacing.lg,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tile: {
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
  },
  label: {
    textAlign: 'center',
  },
});
