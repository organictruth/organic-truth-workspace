import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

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
  lines: BagLine[];
  itemCount: number;
  addItem: (line: Omit<BagLine, 'quantity'>, quantity?: number) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
};

const BagContext = createContext<BagContextValue | null>(null);

export function BagProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<BagLine[]>([]);

  const addItem = useCallback((line: Omit<BagLine, 'quantity'>, quantity = 1) => {
    setLines((current) => {
      const existing = current.find((item) => item.variantId === line.variantId);
      if (!existing) {
        return [...current, { ...line, quantity }];
      }
      return current.map((item) =>
        item.variantId === line.variantId
          ? { ...item, quantity: item.quantity + quantity }
          : item,
      );
    });
  }, []);

  const updateQuantity = useCallback((variantId: string, quantity: number) => {
    setLines((current) =>
      current
        .map((item) => (item.variantId === variantId ? { ...item, quantity } : item))
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const removeItem = useCallback((variantId: string) => {
    setLines((current) => current.filter((item) => item.variantId !== variantId));
  }, []);

  const value = useMemo<BagContextValue>(
    () => ({
      lines,
      itemCount: lines.reduce((sum, line) => sum + line.quantity, 0),
      addItem,
      updateQuantity,
      removeItem,
    }),
    [addItem, lines, removeItem, updateQuantity],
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
