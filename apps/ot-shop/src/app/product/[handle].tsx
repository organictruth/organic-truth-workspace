import { useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';

import { useBag } from '@/bag/BagProvider';
import { Button } from '@/components/Button';
import { CatalogImage } from '@/components/CatalogImage';
import { Price } from '@/components/Price';
import { Text } from '@/components/Text';
import { getStorefrontClient } from '@/storefront/client';
import type { ProductDetail, ProductVariant } from '@/storefront/types';
import { colors, radii, spacing } from '@/theme/tokens';

export default function ProductScreen() {
  const { handle } = useLocalSearchParams<{ handle: string }>();
  const bag = useBag();
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [variantId, setVariantId] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const { width } = useWindowDimensions();

  useEffect(() => {
    if (!handle) {
      return;
    }
    void getStorefrontClient()
      .getProduct(handle)
      .then((data) => {
        setProduct(data);
        setVariantId(data?.variants[0]?.id ?? null);
      });
  }, [handle]);

  const variant: ProductVariant | undefined = useMemo(
    () => product?.variants.find((item) => item.id === variantId) ?? product?.variants[0],
    [product, variantId],
  );

  if (!product) {
    return (
      <View style={styles.safe}>
        <Text variant="body" tone="muted" style={styles.pad}>
          Loading product…
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.safe}>
      <ScrollView style={styles.safe} contentContainerStyle={styles.content}>
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
          {(product.images.length > 0 ? product.images : [null]).map((image, index) => (
            <CatalogImage
              key={`${image?.url ?? 'missing'}-${index}`}
              image={image}
              style={{ width, height: Math.round(width * 0.95) }}
              accessibilityLabel={image?.altText ?? product.title}
            />
          ))}
        </ScrollView>
        <View style={styles.pad}>
          <Text variant="title">{product.title}</Text>
          {variant ? (
            <Price price={variant.price} compareAtPrice={variant.compareAtPrice} />
          ) : null}
          {product.options
            .filter((option) => option.name !== 'Title')
            .map((option) => (
              <View key={option.name} style={styles.optionBlock}>
                <Text variant="caption" tone="muted">
                  {option.name}
                </Text>
                <View style={styles.options}>
                  {option.values.map((value) => {
                    const match = product.variants.find((item) =>
                      item.selectedOptions.some(
                        (selected) =>
                          selected.name === option.name && selected.value === value,
                      ),
                    );
                    const selected = variant?.selectedOptions.some(
                      (item) => item.name === option.name && item.value === value,
                    );
                    return (
                      <Pressable
                        key={value}
                        accessibilityRole="button"
                        onPress={() => match && setVariantId(match.id)}
                        style={[styles.chip, selected && styles.chipSelected]}
                      >
                        <Text variant="bodySmall" tone={selected ? 'ivory' : 'espresso'}>
                          {value}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ))}
          <Text variant="body" tone="muted">
            {product.description}
          </Text>
        </View>
      </ScrollView>
      <View style={styles.footer}>
        <Button
          testID="add-to-bag"
          label={added ? 'Added to bag' : 'Add to bag'}
          disabled={!variant?.availableForSale}
          onPress={() => {
            if (!variant) {
              return;
            }
            bag.addItem({
              variantId: variant.id,
              productHandle: product.handle,
              title: product.title,
              variantTitle: variant.title,
              price: variant.price,
              image: product.image,
            });
            setAdded(true);
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.ivory },
  content: { paddingBottom: spacing.lg },
  footer: {
    padding: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.sand,
    backgroundColor: colors.ivory,
  },
  pad: { padding: spacing.lg, gap: spacing.md },
  optionBlock: { gap: spacing.xs },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  chip: {
    minHeight: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.sand,
    justifyContent: 'center',
  },
  chipSelected: {
    backgroundColor: colors.copper,
    borderColor: colors.copper,
  },
});
