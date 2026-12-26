import { Image } from 'expo-image';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import type { ImageAsset } from '@/storefront/types';
import { colors } from '@/theme/tokens';

type Props = {
  image: ImageAsset | null;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

export function CatalogImage({ image, style, accessibilityLabel }: Props) {
  const source = image?.local ? image.local : image?.url ? { uri: image.url } : null;

  return (
    <View style={[styles.frame, style]}>
      {source ? (
        <Image
          source={source}
          style={styles.image}
          contentFit="cover"
          cachePolicy="memory-disk"
          recyclingKey={image?.url || String(image?.local ?? '')}
          accessibilityRole="image"
          accessibilityLabel={accessibilityLabel ?? image?.altText ?? 'Product image'}
        />
      ) : (
        <View
          accessibilityRole="image"
          accessibilityLabel="Image unavailable"
          style={styles.image}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    backgroundColor: colors.linen,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
