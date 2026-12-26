import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  Linking,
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
import type { ProductLookup, ProductVariant } from '@/storefront/types';
import { colors, radii, spacing } from '@/theme/tokens';

export default function ProductScreen() {
  const { handle } = useLocalSearchParams<{ handle: string }>();
  const router = useRouter();
  const bag = useBag();
  const [lookup, setLookup] = useState<ProductLookup | null>(null);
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
        setLookup(data);
        setVariantId(
          data.status === 'available' ? (data.product.variants[0]?.id ?? null) : null,
        );
      });
  }, [handle]);

  const product = lookup?.status === 'available' ? lookup.product : null;
  const variant: ProductVariant | undefined = useMemo(
    () => product?.variants.find((item) => item.id === variantId) ?? product?.variants[0],
    [product, variantId],
  );
  const availableProduct = product;

  if (!lookup) {
    return (
      <View style={styles.safe}>
        <Text variant="body" tone="muted" style={styles.pad}>
          Loading product…
        </Text>
      </View>
    );
  }

  if (lookup.status === 'missing') {
    return (
      <View style={styles.safe}>
        <Text variant="body" tone="muted" style={styles.pad}>
          This piece is not available in the app.
        </Text>
      </View>
    );
  }

  if (lookup.status === 'web-only') {
    return (
      <View style={styles.safe}>
        <View style={styles.pad}>
          <Text variant="title">{lookup.title}</Text>
          <Text variant="body" tone="muted">
            Available on organictruth.shop
          </Text>
          <Button
            label="View on organictruth.shop"
            onPress={() => {
              void Linking.openURL(lookup.storeUrl);
            }}
          />
          <Button
            label="Back to shop"
            variant="secondary"
            onPress={() => {
              router.replace('/');
            }}
          />
        </View>
      </View>
    );
  }

  if (!availableProduct) {
    return null;
  }

  return (
    <View style={styles.safe}>
      <ScrollView style={styles.safe} contentContainerStyle={styles.content}>
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
          {(availableProduct.images.length > 0 ? availableProduct.images : [null]).map(
            (image, index) => (
              <CatalogImage
                key={`${image?.url ?? 'missing'}-${index}`}
                image={image}
                style={{ width, height: Math.round(width * 0.95) }}
                accessibilityLabel={image?.altText ?? availableProduct.title}
              />
            ),
          )}
        </ScrollView>
        <View style={styles.pad}>
          <Text variant="title">{availableProduct.title}</Text>
          {variant ? (
            <Price price={variant.price} compareAtPrice={variant.compareAtPrice} />
          ) : null}
          {availableProduct.options
            .filter((option) => option.name !== 'Title')
            .map((option) => (
              <View key={option.name} style={styles.optionBlock}>
                <Text variant="caption" tone="muted">
                  {option.name}
                </Text>
                <View style={styles.options}>
                  {option.values.map((value) => {
                    const match = availableProduct.variants.find((item) =>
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
            {availableProduct.description}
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
              productHandle: availableProduct.handle,
              title: availableProduct.title,
              variantTitle: variant.title,
              price: variant.price,
              image: availableProduct.image,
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
