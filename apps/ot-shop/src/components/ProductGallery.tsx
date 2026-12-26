import { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

import { productGalleryWidth } from '@/catalog/productGalleryWidth';
import { CatalogImage } from '@/components/CatalogImage';
import { Text } from '@/components/Text';
import type { ImageAsset } from '@/storefront/types';
import { useTheme } from '@/theme/ThemeProvider';
import { useReduceMotion } from '@/theme/useReduceMotion';
import { colors, spacing } from '@/theme/tokens';

type Props = {
  images: ImageAsset[];
  title: string;
};

export function ProductGallery({ images, title }: Props) {
  const { width, height } = useWindowDimensions();
  const theme = useTheme();
  const reduceMotion = useReduceMotion();
  const [zoomIndex, setZoomIndex] = useState<number | null>(null);
  const [page, setPage] = useState(0);
  const slides = images.length > 0 ? images : [null];
  const slideWidth = productGalleryWidth(width);
  const slideHeight = Math.min(Math.round(slideWidth * 1.15), Math.round(height * 0.68));

  function onScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const next = Math.round(event.nativeEvent.contentOffset.x / slideWidth);
    if (next !== page && next >= 0 && next < slides.length) {
      setPage(next);
    }
  }

  return (
    <View testID="product-gallery" style={styles.gallery}>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        style={{ width: slideWidth }}
      >
        {slides.map((image, index) => (
          <Pressable
            key={`${image?.url ?? 'missing'}-${index}`}
            accessibilityRole="imagebutton"
            accessibilityLabel={`${image?.altText ?? title}. Open zoomed image`}
            onPress={() => setZoomIndex(index)}
          >
            <CatalogImage
              image={image}
              style={{ width: slideWidth, height: slideHeight }}
              accessibilityLabel={image?.altText ?? title}
            />
          </Pressable>
        ))}
      </ScrollView>
      {slides.length > 1 ? (
        <View
          style={styles.dots}
          accessibilityLabel={`Image ${page + 1} of ${slides.length}`}
        >
          {slides.map((image, index) => (
            <View
              key={`${image?.url ?? 'dot'}-${index}`}
              style={[
                styles.dot,
                {
                  backgroundColor: index === page ? theme.text : theme.border,
                },
              ]}
            />
          ))}
        </View>
      ) : null}
      <Modal
        visible={zoomIndex !== null}
        animationType={reduceMotion ? 'none' : 'fade'}
        onRequestClose={() => setZoomIndex(null)}
      >
        <View style={styles.zoom}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close zoomed image"
            onPress={() => setZoomIndex(null)}
            style={styles.close}
          >
            <Text variant="bodySmall" tone="ivory">
              Close
            </Text>
          </Pressable>
          <ScrollView
            maximumZoomScale={3}
            minimumZoomScale={1}
            centerContent
            contentContainerStyle={styles.zoomContent}
          >
            <CatalogImage
              image={zoomIndex !== null ? (slides[zoomIndex] ?? null) : null}
              style={{ width, height: Math.round(height * 0.8) }}
              accessibilityLabel={title}
            />
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  gallery: {
    alignItems: 'center',
  },
  dots: {
    flexDirection: 'row',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  zoom: {
    flex: 1,
    backgroundColor: colors.espresso,
    justifyContent: 'center',
  },
  close: {
    position: 'absolute',
    top: spacing.xxl,
    right: spacing.lg,
    zIndex: 2,
    minHeight: 44,
    justifyContent: 'center',
  },
  zoomContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
});
