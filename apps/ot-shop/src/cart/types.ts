import type { ImageAsset, Money } from '@/storefront/types';

export type QuantityRule = {
  minimum: number;
  maximum: number | null;
  increment: number;
};

export type CartLine = {
  id: string;
  variantId: string;
  productHandle: string;
  title: string;
  variantTitle: string;
  quantity: number;
  availableForSale: boolean;
  quantityRule: QuantityRule;
  price: Money;
  lineTotal: Money;
  image: ImageAsset | null;
  tags: string[];
};

export type CartDiscount = {
  code: string;
  applicable: boolean;
};

export type CartSnapshot = {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  lines: CartLine[];
  discountCodes: CartDiscount[];
  subtotal: Money;
  total: Money;
  warnings: string[];
};

export type CartClient = {
  getCart: (id: string) => Promise<CartSnapshot | null>;
  createCart: (variantId: string, quantity: number) => Promise<CartSnapshot>;
  addLine: (cartId: string, variantId: string, quantity: number) => Promise<CartSnapshot>;
  updateLine: (cartId: string, lineId: string, quantity: number) => Promise<CartSnapshot>;
  removeLine: (cartId: string, lineId: string) => Promise<CartSnapshot>;
  updateDiscountCodes: (cartId: string, codes: string[]) => Promise<CartSnapshot>;
  updateBuyerIdentity: (
    cartId: string,
    customerAccessToken: string | null,
  ) => Promise<CartSnapshot>;
};
