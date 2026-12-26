import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useEffect, useMemo, useState } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useBag } from '@/bag/BagProvider';
import { Button } from '@/components/Button';
import { StackHeaderBack } from '@/components/StackHeaderBack';
import { Price } from '@/components/Price';
import { ProductCard } from '@/components/ProductCard';
import { ProductGallery } from '@/components/ProductGallery';
import { Text } from '@/components/Text';
import { VariantPicker } from '@/components/VariantPicker';
import { productGalleryWidth } from '@/catalog/productGalleryWidth';
import { loadRecentlyViewed, rememberRecentlyViewed } from '@/catalog/recentlyViewed';
import { shopperMessage } from '@/errors/shopperMessage';
import { RETURNS_POLICY_URL, SHIPPING_POLICY_URL } from '@/config/links';
import { bottomSafePadding } from '@/layout/safeArea';
import { descriptionBlocks } from '@/storefront/catalogBrowse';
import { getStorefrontClient } from '@/storefront/client';
import type { ProductCardModel, ProductLookup, ProductVariant } from '@/storefront/types';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';
import { markMeaningfulMoment } from '@/notifications/promptState';
import { useWishlist } from '@/wishlist/WishlistProvider';

export default function ProductScreen() {
  const params = useLocalSearchParams<{ handle: string | string[] }>();
  const handle = Array.isArray(params.handle) ? params.handle[0] : params.handle;
  const router = useRouter();
  const bag = useBag();
  const wishlist = useWishlist();
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const galleryWidth = productGalleryWidth(width);
  const matchGalleryWidth = width > galleryWidth;
  const [lookup, setLookup] = useState<ProductLookup | null>(null);
  const [recent, setRecent] = useState<ProductCardModel[]>([]);
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [variantId, setVariantId] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!handle) {
      return;
    }
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (!cancelled) {
        setLookup(null);
        setLoadError(null);
      }
    });
    void getStorefrontClient()
      .getProduct(handle)
      .then((data) => {
        if (cancelled) {
          return;
        }
        setLookup(data);
        if (data.status === 'available') {
          void rememberRecentlyViewed(data.product).then(() =>
            loadRecentlyViewed().then((items) =>
              setRecent(items.filter((item) => item.handle !== data.product.handle)),
            ),
          );
          const firstAvailable =
            data.product.variants.find((item) => item.availableForSale) ??
            data.product.variants[0];
          setVariantId(firstAvailable?.id ?? null);
          setSelected(
            Object.fromEntries(
              (firstAvailable?.selectedOptions ?? []).map((option) => [
                option.name,
                option.value,
              ]),
            ),
          );
        } else {
          setVariantId(null);
          setSelected({});
        }
        setAdded(false);
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setLoadError(shopperMessage(error, 'Unable to load this piece'));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [handle, reloadKey]);

  const product = lookup?.status === 'available' ? lookup.product : null;
  const variant: ProductVariant | undefined = useMemo(
    () => product?.variants.find((item) => item.id === variantId) ?? product?.variants[0],
    [product, variantId],
  );

  const header = (
    <Stack.Screen
      options={{
        headerLeft: () => <StackHeaderBack />,
        headerRight: () => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open bag"
            testID="open-bag"
            onPress={() => router.push('/bag')}
            style={{ minHeight: 44, minWidth: 44, justifyContent: 'center' }}
          >
            <Text variant="bodySmall">Bag</Text>
          </Pressable>
        ),
      }}
    />
  );

  if (loadError) {
    return (
      <View style={styles.safe}>
        {header}
        <Text variant="body" tone="muted" style={styles.pad}>
          {loadError}
        </Text>
        <Button label="Retry" onPress={() => setReloadKey((value) => value + 1)} />
      </View>
    );
  }

  if (!lookup) {
    return (
      <View style={styles.safe}>
        {header}
        <Text variant="body" tone="muted" style={styles.pad}>
          Loading product…
        </Text>
      </View>
    );
  }

  if (lookup.status === 'missing') {
    return (
      <View style={styles.safe}>
        {header}
        <Text variant="body" tone="muted" style={styles.pad}>
          This piece is not available in the app.
        </Text>
      </View>
    );
  }

  if (lookup.status === 'web-only') {
    return (
      <View style={styles.safe}>
        {header}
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

  if (!product) {
    return <View style={styles.safe}>{header}</View>;
  }

  const saved = wishlist.has(product.id);
  const blocks = descriptionBlocks(product.descriptionHtml, product.description);
  const soldOut = !variant?.availableForSale;

  return (
    <View
      style={[styles.safe, { backgroundColor: theme.background }]}
      testID="product-screen"
    >
      {header}
      <ScrollView
        style={[styles.safe, { backgroundColor: theme.background }]}
        contentContainerStyle={styles.content}
      >
        <ProductGallery images={product.images} title={product.title} />
        <View style={styles.pad}>
          <Text variant="productTitle">{product.title}</Text>
          {variant ? (
            <Price price={variant.price} compareAtPrice={variant.compareAtPrice} />
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={saved ? 'Remove from wishlist' : 'Save to wishlist'}
            testID="save-wishlist"
            onPress={() => wishlist.toggle(product)}
            style={styles.wish}
          >
            <Text variant="bodySmall" tone={saved ? 'copper' : 'muted'}>
              {saved ? 'Saved' : 'Save to wishlist'}
            </Text>
          </Pressable>
          <VariantPicker
            product={product}
            variant={variant}
            selected={selected}
            onSelect={(next, nextVariant) => {
              void Haptics.selectionAsync();
              setSelected(next);
              if (nextVariant) {
                setVariantId(nextVariant.id);
              }
              setAdded(false);
            }}
          />
          {blocks.map((block) => (
            <Text key={block} variant="body" tone="muted">
              {block}
            </Text>
          ))}
          <Text variant="bodySmall" tone="muted">
            Ships internationally.
          </Text>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel="Shipping policy"
            onPress={() => {
              void Linking.openURL(SHIPPING_POLICY_URL);
            }}
            style={styles.wish}
          >
            <Text variant="bodySmall" tone="copper">
              Shipping
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel="Returns policy"
            onPress={() => {
              void Linking.openURL(RETURNS_POLICY_URL);
            }}
            style={styles.wish}
          >
            <Text variant="bodySmall" tone="copper">
              Returns
            </Text>
          </Pressable>
          {product.recommendations.length > 0 ? (
            <View style={styles.related} testID="related-products">
              <Text variant="heading">You may also like</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.relatedRail}
              >
                {product.recommendations.map((item) => (
                  <ProductCard key={item.id} product={item} />
                ))}
              </ScrollView>
            </View>
          ) : null}
          {recent.length > 0 ? (
            <View style={styles.related} testID="recently-viewed">
              <Text variant="heading">Recently viewed</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.relatedRail}
              >
                {recent.map((item) => (
                  <ProductCard key={item.id} product={item} />
                ))}
              </ScrollView>
            </View>
          ) : null}
        </View>
      </ScrollView>
      <View
        style={[
          styles.footer,
          {
            backgroundColor: theme.background,
            borderTopColor: theme.border,
            paddingBottom: bottomSafePadding(insets.bottom, spacing.lg),
          },
        ]}
      >
        <View style={matchGalleryWidth ? { width: galleryWidth } : styles.fullWidth}>
          <Button
            testID="add-to-bag"
            label={soldOut ? 'Sold out' : added ? 'Added to bag' : 'Add to bag'}
            disabled={soldOut || !variant}
            onPress={() => {
              if (!variant) {
                return;
              }
              void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              void bag
                .addItem({
                  variantId: variant.id,
                  productHandle: product.handle,
                  title: product.title,
                  variantTitle: variant.title,
                  price: variant.price,
                  image: product.image,
                })
                .then(() => {
                  setAdded(true);
                  markMeaningfulMoment();
                })
                .catch(() => setAdded(false));
            }}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: {
    paddingBottom: spacing.lg,
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
  },
  footer: {
    padding: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
    alignItems: 'center',
  },
  fullWidth: { width: '100%' },
  pad: { padding: spacing.lg, gap: spacing.md },
  wish: { minHeight: 44, justifyContent: 'center' },
  related: { gap: spacing.md, paddingTop: spacing.md },
  relatedRail: { gap: spacing.md },
});
