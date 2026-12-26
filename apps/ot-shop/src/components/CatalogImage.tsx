import { Image } from 'expo-image';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import type { ImageAsset } from '@/storefront/types';
import { useTheme } from '@/theme/ThemeProvider';

type Props = {
  image: ImageAsset | null;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

export function CatalogImage({ image, style, accessibilityLabel }: Props) {
  const theme = useTheme();
  const source = image?.local ? image.local : image?.url ? { uri: image.url } : null;

  return (
    <View style={[styles.frame, { backgroundColor: theme.surface }, style]}>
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
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
