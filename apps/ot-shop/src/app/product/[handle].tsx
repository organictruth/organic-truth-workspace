import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { useEffect, useMemo, useState } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useBag } from '@/bag/BagProvider';
import { BagButton } from '@/components/BagButton';
import { Button } from '@/components/Button';
import { Accordion } from '@/components/Accordion';
import { Price } from '@/components/Price';
import { ProductCard } from '@/components/ProductCard';
import { ProductGallery } from '@/components/ProductGallery';
import { ProductSkeleton } from '@/components/Skeleton';
import { StackHeaderBack } from '@/components/StackHeaderBack';
import { Text } from '@/components/Text';
import { VariantPicker } from '@/components/VariantPicker';
import { WishlistHeart } from '@/components/WishlistHeart';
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

export default function ProductScreen() {
  const params = useLocalSearchParams<{ handle: string | string[] }>();
  const handle = Array.isArray(params.handle) ? params.handle[0] : params.handle;
  const router = useRouter();
  const bag = useBag();
  const theme = useTheme();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const galleryWidth = productGalleryWidth(width);
  const galleryHeight = Math.min(
    Math.round(galleryWidth * 1.15),
    Math.round(height * 0.68),
  );
  const [lookup, setLookup] = useState<ProductLookup | null>(null);
  const [recent, setRecent] = useState<ProductCardModel[]>([]);
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [variantId, setVariantId] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [scrollY, setScrollY] = useState(0);
  const [descriptionOpen, setDescriptionOpen] = useState(false);
  const [footerHeight, setFooterHeight] = useState(88);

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
  const headerSolid = scrollY > galleryHeight * 0.55;
  const showHeaderTitle = Boolean(product && scrollY > galleryHeight * 0.7);

  const overlay = (
    <View
      pointerEvents="box-none"
      style={[
        styles.overlay,
        {
          paddingTop: insets.top,
          backgroundColor: headerSolid ? theme.background : 'transparent',
          borderBottomColor: headerSolid ? theme.border : 'transparent',
        },
      ]}
    >
      <StatusBar style={headerSolid ? 'dark' : 'light'} />
      {headerSolid ? null : (
        <LinearGradient
          pointerEvents="none"
          colors={['rgba(41, 37, 31, 0.55)', 'rgba(41, 37, 31, 0)']}
          style={styles.statusScrim}
        />
      )}
      <StackHeaderBack backed={!headerSolid} />
      {showHeaderTitle && product ? (
        <Text variant="bodySmall" numberOfLines={1} style={styles.overlayTitle}>
          {product.title}
        </Text>
      ) : (
        <View style={styles.overlayTitle} />
      )}
      <BagButton backed={!headerSolid} />
    </View>
  );

  if (loadError) {
    return (
      <View style={[styles.safe, { backgroundColor: theme.background }]}>
        <Stack.Screen options={{ headerShown: false }} />
        {overlay}
        <Text variant="body" tone="muted" style={styles.pad}>
          {loadError}
        </Text>
        <Button label="Retry" onPress={() => setReloadKey((value) => value + 1)} />
      </View>
    );
  }

  if (!lookup) {
    return (
      <View style={[styles.safe, { backgroundColor: theme.background }]}>
        <Stack.Screen options={{ headerShown: false }} />
        {overlay}
        <ProductSkeleton />
      </View>
    );
  }

  if (lookup.status === 'missing') {
    return (
      <View style={[styles.safe, { backgroundColor: theme.background }]}>
        <Stack.Screen options={{ headerShown: false }} />
        {overlay}
        <Text variant="body" tone="muted" style={styles.pad}>
          This piece is not available in the app.
        </Text>
      </View>
    );
  }

  if (lookup.status === 'web-only') {
    return (
      <View style={[styles.safe, { backgroundColor: theme.background }]}>
        <Stack.Screen options={{ headerShown: false }} />
        {overlay}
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
    return (
      <View style={styles.safe}>
        <Stack.Screen options={{ headerShown: false }} />
        {overlay}
      </View>
    );
  }

  const blocks = descriptionBlocks(product.descriptionHtml, product.description);
  const description = blocks.join(' ');
  const soldOut = !variant?.availableForSale;

  return (
    <View
      style={[styles.safe, { backgroundColor: theme.background }]}
      testID="product-screen"
    >
      <Stack.Screen options={{ headerShown: false }} />
      {overlay}
      <ScrollView
        style={[styles.safe, { backgroundColor: theme.background }]}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: footerHeight + spacing.md },
        ]}
        onScroll={(event: NativeSyntheticEvent<NativeScrollEvent>) => {
          setScrollY(event.nativeEvent.contentOffset.y);
        }}
        scrollEventThrottle={16}
      >
        <ProductGallery images={product.images} title={product.title} />
        <View style={styles.pad}>
          <View style={styles.titleRow}>
            <Text variant="productTitle" style={styles.title}>
              {product.title}
            </Text>
            <WishlistHeart product={product} testID="save-wishlist" />
          </View>
          {variant ? (
            <Price price={variant.price} compareAtPrice={variant.compareAtPrice} />
          ) : null}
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
          {description ? (
            <View style={styles.description}>
              <Text
                variant="body"
                tone="muted"
                numberOfLines={descriptionOpen ? undefined : 3}
              >
                {description}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={descriptionOpen ? 'Read less' : 'Read more'}
                onPress={() => setDescriptionOpen((value) => !value)}
                style={styles.readMore}
              >
                <Text variant="bodySmall" tone="copper">
                  {descriptionOpen ? 'Read less' : 'Read more'}
                </Text>
              </Pressable>
            </View>
          ) : null}
          <Text variant="bodySmall" tone="muted">
            Ships internationally. Returns follow the store policy.
          </Text>
          <Accordion title="Details" testID="pdp-details">
            {blocks.map((block) => (
              <Text key={block} variant="body" tone="muted">
                {block}
              </Text>
            ))}
          </Accordion>
          <Accordion title="Shipping & returns" testID="pdp-shipping">
            <Text variant="body" tone="muted">
              Ships internationally.
            </Text>
            <Pressable
              accessibilityRole="link"
              accessibilityLabel="Shipping policy"
              onPress={() => {
                void Linking.openURL(SHIPPING_POLICY_URL);
              }}
              style={styles.readMore}
            >
              <Text variant="bodySmall" tone="copper">
                Shipping policy
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="link"
              accessibilityLabel="Returns policy"
              onPress={() => {
                void Linking.openURL(RETURNS_POLICY_URL);
              }}
              style={styles.readMore}
            >
              <Text variant="bodySmall" tone="copper">
                Returns policy
              </Text>
            </Pressable>
          </Accordion>
          <Accordion title="Care" testID="pdp-care">
            <Text variant="body" tone="muted">
              Follow the care notes included with the piece. Store it in a dry place away
              from direct sun.
            </Text>
          </Accordion>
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
        onLayout={(event) => {
          setFooterHeight(event.nativeEvent.layout.height);
        }}
        style={[
          styles.footer,
          {
            backgroundColor: theme.background,
            borderTopColor: theme.border,
            paddingBottom: bottomSafePadding(insets.bottom, spacing.md),
          },
        ]}
      >
        <View style={styles.footerPrice}>
          {variant ? (
            <Price price={variant.price} compareAtPrice={variant.compareAtPrice} />
          ) : null}
        </View>
        <View style={styles.footerAction}>
          <Button
            testID="add-to-bag"
            label={soldOut ? 'Sold out' : added ? 'Added to bag' : 'Add to bag'}
            disabled={soldOut || !variant}
            onPress={() => {
              if (!variant) {
                return;
              }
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
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 4,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  statusScrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    left: 0,
    height: 120,
  },
  overlayTitle: {
    flex: 1,
    textAlign: 'center',
  },
  content: {
    paddingBottom: spacing.lg,
    width: '100%',
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  footerPrice: {
    minWidth: 88,
  },
  footerAction: {
    flex: 1,
  },
  pad: { padding: spacing.lg, gap: spacing.md },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
  },
  description: {
    gap: spacing.xs,
  },
  readMore: {
    minHeight: 44,
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  related: { gap: spacing.md, paddingTop: spacing.md },
  relatedRail: { gap: spacing.lg },
});
