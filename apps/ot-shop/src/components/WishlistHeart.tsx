import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';

import { Icon } from '@/components/Icon';
import type { ProductCardModel } from '@/storefront/types';
import { useTheme } from '@/theme/ThemeProvider';
import { touchTarget } from '@/theme/tokens';
import { useReduceMotion } from '@/theme/useReduceMotion';
import { useWishlist } from '@/wishlist/WishlistProvider';

type Props = {
  product: ProductCardModel;
  testID?: string;
  overlay?: boolean;
};

export function WishlistHeart({ product, testID, overlay = false }: Props) {
  const wishlist = useWishlist();
  const theme = useTheme();
  const reduceMotion = useReduceMotion();
  const saved = wishlist.has(product.id);
  const [scale] = useState(() => new Animated.Value(1));
  const primed = useRef(false);

  useEffect(() => {
    if (!primed.current) {
      primed.current = true;
      return;
    }
    if (reduceMotion) {
      scale.setValue(1);
      return;
    }
    Animated.sequence([
      Animated.timing(scale, {
        toValue: 1.12,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 1,
        duration: 140,
        useNativeDriver: true,
      }),
    ]).start();
  }, [reduceMotion, saved, scale]);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={saved ? 'Remove from wishlist' : 'Save to wishlist'}
      accessibilityState={{ selected: saved }}
      testID={testID}
      onPress={() => {
        void Haptics.selectionAsync();
        wishlist.toggle(product);
      }}
      style={[styles.button, overlay ? styles.overlay : null]}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        <Icon
          name="heart"
          filled={saved}
          color={saved ? theme.accent : overlay ? theme.text : theme.textMuted}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: touchTarget,
    minWidth: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlay: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(250, 247, 242, 0.88)',
    borderRadius: 22,
  },
});
