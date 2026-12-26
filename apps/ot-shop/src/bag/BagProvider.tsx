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
import { getCartClient } from '@/cart/client';
import { clampQuantity, nextQuantity } from '@/cart/quantity';
import { clearCartId, loadCartId, saveCartId } from '@/cart/storage';
import type { CartLine, CartSnapshot } from '@/cart/types';
import { getCheckoutAdapter } from '@/checkout/checkoutClient';
import type { ImageAsset, Money } from '@/storefront/types';

export type BagLine = {
  variantId: string;
  productHandle: string;
  title: string;
  variantTitle: string;
  price: Money;
  image: ImageAsset | null;
  quantity: number;
};

type BagContextValue = {
  lines: CartLine[];
  itemCount: number;
  cart: CartSnapshot | null;
  loading: boolean;
  error: string | null;
  checkoutError: string | null;
  addItem: (line: Omit<BagLine, 'quantity'>, quantity?: number) => Promise<void>;
  updateQuantity: (lineId: string, quantity: number) => Promise<void>;
  changeQuantity: (lineId: string, direction: 1 | -1) => Promise<void>;
  removeItem: (lineId: string) => Promise<void>;
  applyDiscount: (code: string) => Promise<void>;
  checkout: () => Promise<void>;
  retry: () => Promise<void>;
  clearBag: () => Promise<void>;
};

const BagContext = createContext<BagContextValue | null>(null);

export function BagProvider({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const [cart, setCart] = useState<CartSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const queue = useRef(Promise.resolve());
  const cartRef = useRef<CartSnapshot | null>(null);

  const persist = useCallback(async (next: CartSnapshot | null) => {
    cartRef.current = next;
    setCart(next);
    if (next?.id) {
      await saveCartId(next.id);
      if (next.checkoutUrl) {
        getCheckoutAdapter().preload(next.checkoutUrl);
      }
    } else {
      await clearCartId();
    }
  }, []);

  const hydrate = useCallback(() => {
    return loadCartId()
      .then((cartId) => {
        if (!cartId) {
          cartRef.current = null;
          setCart(null);
          setError(null);
          return;
        }
        return getCartClient()
          .getCart(cartId)
          .then((existing) => persist(existing))
          .then(() => setError(null));
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Unable to load the bag');
      })
      .finally(() => setLoading(false));
  }, [persist]);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!cart?.id) {
      return;
    }
    void getCartClient()
      .updateBuyerIdentity(cart.id, auth.session?.accessToken ?? null)
      .then((next) => persist(next))
      .catch((err: unknown) => {
        setCheckoutError(
          err instanceof Error ? err.message : 'Unable to attach the signed-in customer',
        );
      });
  }, [auth.session?.accessToken, cart?.checkoutUrl, cart?.id, persist]);

  const addItem = useCallback(
    async (line: Omit<BagLine, 'quantity'>, quantity = 1) => {
      setError(null);
      try {
        const run = queue.current.then(async () => {
          await hydrate();
          const client = getCartClient();
          const currentId = cartRef.current?.id;
          const next = currentId
            ? await client.addLine(currentId, line.variantId, quantity)
            : await client.createCart(line.variantId, quantity);
          await persist(next);
        });
        queue.current = run.then(
          () => undefined,
          () => undefined,
        );
        await run;
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Unable to add that piece';
        setError(message);
        throw err instanceof Error ? err : new Error(message);
      }
    },
    [hydrate, persist],
  );

  const updateQuantity = useCallback(
    async (lineId: string, quantity: number) => {
      if (!cart?.id) {
        return;
      }
      const line = cart.lines.find((item) => item.id === lineId);
      if (!line) {
        return;
      }
      setError(null);
      try {
        const client = getCartClient();
        const nextQty = clampQuantity(quantity, line.quantityRule);
        const next =
          nextQty <= 0
            ? await client.removeLine(cart.id, lineId)
            : await client.updateLine(cart.id, lineId, nextQty);
        await persist(next.lines.length > 0 ? next : null);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Unable to update that quantity');
      }
    },
    [cart, persist],
  );

  const changeQuantity = useCallback(
    async (lineId: string, direction: 1 | -1) => {
      const line = cart?.lines.find((item) => item.id === lineId);
      if (!line) {
        return;
      }
      await updateQuantity(
        lineId,
        nextQuantity(line.quantity, direction, line.quantityRule),
      );
    },
    [cart?.lines, updateQuantity],
  );

  const removeItem = useCallback(
    async (lineId: string) => {
      if (!cart?.id) {
        return;
      }
      setError(null);
      try {
        const next = await getCartClient().removeLine(cart.id, lineId);
        await persist(next.lines.length > 0 ? next : null);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Unable to remove that piece');
      }
    },
    [cart, persist],
  );

  const applyDiscount = useCallback(
    async (code: string) => {
      if (!cart?.id) {
        return;
      }
      setError(null);
      try {
        const codes = code.trim() ? [code.trim()] : [];
        const next = await getCartClient().updateDiscountCodes(cart.id, codes);
        await persist(next);
        if (codes.length > 0 && next.discountCodes.some((item) => !item.applicable)) {
          setError('That discount code is not applicable to this bag.');
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Unable to apply that code');
      }
    },
    [cart, persist],
  );

  const clearBag = useCallback(async () => {
    await persist(null);
  }, [persist]);

  const checkout = useCallback(async () => {
    if (!cart?.checkoutUrl) {
      setCheckoutError('Checkout is not ready yet.');
      return;
    }
    if (cart.lines.some((line) => !line.availableForSale)) {
      setCheckoutError('Remove sold-out pieces before checkout.');
      return;
    }
    setCheckoutError(null);
    getCheckoutAdapter().preload(cart.checkoutUrl);
    await getCheckoutAdapter().present(cart.checkoutUrl, {
      onCompleted: () => {
        void clearBag();
      },
      onCanceled: () => {
        setCheckoutError(null);
      },
      onFailed: (message) => {
        setCheckoutError(message);
      },
    });
  }, [cart, clearBag]);

  const value = useMemo<BagContextValue>(
    () => ({
      lines: cart?.lines ?? [],
      itemCount: cart?.totalQuantity ?? 0,
      cart,
      loading,
      error,
      checkoutError,
      addItem,
      updateQuantity,
      changeQuantity,
      removeItem,
      applyDiscount,
      checkout,
      retry: hydrate,
      clearBag,
    }),
    [
      addItem,
      applyDiscount,
      cart,
      changeQuantity,
      checkout,
      checkoutError,
      clearBag,
      error,
      hydrate,
      loading,
      removeItem,
      updateQuantity,
    ],
  );

  return <BagContext.Provider value={value}>{children}</BagContext.Provider>;
}

export function useBag(): BagContextValue {
  const value = useContext(BagContext);
  if (!value) {
    throw new Error('useBag must be used within BagProvider');
  }
  return value;
}
