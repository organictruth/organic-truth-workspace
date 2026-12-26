import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import type { ProductCardModel } from '@/storefront/types';

type WishlistContextValue = {
  items: ProductCardModel[];
  has: (productId: string) => boolean;
  toggle: (product: ProductCardModel) => void;
};

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ProductCardModel[]>([]);

  const has = useCallback(
    (productId: string) => items.some((item) => item.id === productId),
    [items],
  );

  const toggle = useCallback((product: ProductCardModel) => {
    setItems((current) =>
      current.some((item) => item.id === product.id)
        ? current.filter((item) => item.id !== product.id)
        : [...current, product],
    );
  }, []);

  const value = useMemo(() => ({ items, has, toggle }), [has, items, toggle]);

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist(): WishlistContextValue {
  const value = useContext(WishlistContext);
  if (!value) {
    throw new Error('useWishlist must be used within WishlistProvider');
  }
  return value;
}
