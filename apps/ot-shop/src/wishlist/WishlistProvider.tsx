import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { useAuth } from '@/auth/AuthProvider';
import { getStorefrontClient } from '@/storefront/client';
import type { ProductCardModel } from '@/storefront/types';
import {
  dropWebOnlyWishlistItems,
  mergeWishlistRecords,
  readRemoteWishlist,
  writeRemoteWishlist,
} from '@/wishlist/wishlistSync';

type WishlistContextValue = {
  items: ProductCardModel[];
  has: (productId: string) => boolean;
  toggle: (product: ProductCardModel) => void;
  clear: () => Promise<void>;
};

const STORAGE_KEY = 'ot-shop.wishlist';
const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const [items, setItems] = useState<ProductCardModel[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const itemsRef = useRef(items);

  const persist = useCallback(async (next: ProductCardModel[]) => {
    itemsRef.current = next;
    setItems(next);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return next;
  }, []);

  useEffect(() => {
    void AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!raw) {
          return;
        }
        try {
          const stored = JSON.parse(raw) as ProductCardModel[];
          itemsRef.current = stored;
          setItems(stored);
        } catch {
          itemsRef.current = [];
          setItems([]);
        }
      })
      .finally(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (!hydrated || !auth.session) {
      return;
    }
    const customerId = auth.session.customerId;
    void (async () => {
      try {
        const remote = await readRemoteWishlist();
        const localItems = itemsRef.current;
        const local = localItems.map((item) => ({ id: item.id, handle: item.handle }));
        const merged = mergeWishlistRecords(local, remote);
        const hydrated: ProductCardModel[] = [];
        for (const record of merged) {
          const existing = localItems.find((item) => item.id === record.id);
          if (existing) {
            hydrated.push(existing);
            continue;
          }
          const lookup = await getStorefrontClient().getProduct(record.handle);
          if (lookup.status === 'available') {
            hydrated.push({
              id: lookup.product.id,
              handle: lookup.product.handle,
              title: lookup.product.title,
              image: lookup.product.image,
              price: lookup.product.price,
              compareAtPrice: lookup.product.compareAtPrice,
              availableForSale: lookup.product.availableForSale,
            });
          }
        }
        const safe = await dropWebOnlyWishlistItems(hydrated);
        await persist(safe);
        await writeRemoteWishlist(
          customerId,
          safe.map((item) => ({ id: item.id, handle: item.handle })),
        );
      } catch {
        // Keep the local wishlist if the metafield definition is not writable yet.
      }
    })();
    // Merge once per signed-in customer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.session?.customerId, hydrated, persist]);

  const has = useCallback(
    (productId: string) => items.some((item) => item.id === productId),
    [items],
  );

  const toggle = useCallback(
    (product: ProductCardModel) => {
      const next = items.some((item) => item.id === product.id)
        ? items.filter((item) => item.id !== product.id)
        : [...items, product];
      void persist(next).then((saved) => {
        if (!auth.session) {
          return;
        }
        void writeRemoteWishlist(
          auth.session.customerId,
          saved.map((item) => ({ id: item.id, handle: item.handle })),
        ).catch(() => undefined);
      });
    },
    [auth.session, items, persist],
  );

  const clear = useCallback(async () => {
    await persist([]);
  }, [persist]);

  const value = useMemo(
    () => ({ items, has, toggle, clear }),
    [clear, has, items, toggle],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist(): WishlistContextValue {
  const value = useContext(WishlistContext);
  if (!value) {
    throw new Error('useWishlist must be used within WishlistProvider');
  }
  return value;
}
