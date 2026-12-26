import { clampQuantity, DEFAULT_QUANTITY_RULE } from '@/cart/quantity';
import type { CartClient, CartLine, CartSnapshot } from '@/cart/types';
import { mockProducts } from '@/storefront/mockData';

let cart: CartSnapshot | null = null;
let lineSeq = 1;

function emptyMoney(amount = '0') {
  return { amount, currencyCode: 'USD' };
}

function snapshot(): CartSnapshot {
  if (!cart) {
    cart = {
      id: 'gid://example/Cart/mock',
      checkoutUrl: 'https://organictruth.shop/cart/c/mock',
      totalQuantity: 0,
      lines: [],
      discountCodes: [],
      subtotal: emptyMoney(),
      total: emptyMoney(),
      warnings: [],
    };
  }
  const subtotal = cart.lines.reduce(
    (sum, line) => sum + Number(line.price.amount) * line.quantity,
    0,
  );
  cart.totalQuantity = cart.lines.reduce((sum, line) => sum + line.quantity, 0);
  cart.subtotal = emptyMoney(subtotal.toFixed(2));
  cart.total = emptyMoney(subtotal.toFixed(2));
  return { ...cart, lines: [...cart.lines] };
}

function findVariant(variantId: string) {
  for (const product of mockProducts) {
    const variant = product.variants.find((item) => item.id === variantId);
    if (variant) {
      return { product, variant };
    }
  }
  return null;
}

export function createMockCartClient(): CartClient {
  return {
    async getCart(id: string) {
      return cart?.id === id ? snapshot() : null;
    },
    async createCart(variantId: string, quantity: number) {
      cart = null;
      return this.addLine('gid://example/Cart/mock', variantId, quantity);
    },
    async addLine(_cartId: string, variantId: string, quantity: number) {
      const match = findVariant(variantId);
      if (!match) {
        throw new Error('Unable to add that piece');
      }
      const current = snapshot();
      const existing = current.lines.find((line) => line.variantId === variantId);
      const nextQty = clampQuantity(
        (existing?.quantity ?? 0) + quantity,
        match.variant.quantityRule,
      );
      if (existing) {
        existing.quantity = nextQty;
      } else {
        const line: CartLine = {
          id: `gid://example/CartLine/${lineSeq++}`,
          variantId,
          productHandle: match.product.handle,
          title: match.product.title,
          variantTitle: match.variant.title,
          quantity: nextQty,
          availableForSale: match.variant.availableForSale,
          quantityRule: match.variant.quantityRule ?? DEFAULT_QUANTITY_RULE,
          price: match.variant.price,
          lineTotal: match.variant.price,
          image: match.product.image,
          tags: [],
        };
        current.lines.push(line);
      }
      cart = current;
      return snapshot();
    },
    async updateLine(_cartId: string, lineId: string, quantity: number) {
      const current = snapshot();
      current.lines = current.lines
        .map((line) =>
          line.id === lineId
            ? { ...line, quantity: clampQuantity(quantity, line.quantityRule) }
            : line,
        )
        .filter((line) => line.quantity > 0);
      cart = current;
      return snapshot();
    },
    async removeLine(_cartId: string, lineId: string) {
      const current = snapshot();
      current.lines = current.lines.filter((line) => line.id !== lineId);
      cart = current;
      return snapshot();
    },
    async updateBuyerIdentity() {
      return snapshot();
    },
    async updateDiscountCodes(_cartId: string, codes: string[]) {
      const current = snapshot();
      current.discountCodes = codes.map((code) => ({
        code,
        applicable: code.trim().toUpperCase() === 'EXAMPLE',
      }));
      cart = current;
      return snapshot();
    },
  };
}

export function resetMockCart(): void {
  cart = null;
  lineSeq = 1;
}
