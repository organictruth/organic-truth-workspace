import {
  CART_BUYER_IDENTITY_MUTATION,
  CART_CREATE_MUTATION,
  CART_DISCOUNT_MUTATION,
  CART_LINES_ADD_MUTATION,
  CART_LINES_REMOVE_MUTATION,
  CART_LINES_UPDATE_MUTATION,
  CART_QUERY,
} from '@/cart/documents';
import { cartErrorMessage, warningMessages } from '@/cart/errors';
import { mapCart, webOnlyCartLines, type GraphqlCart } from '@/cart/mapper';
import type { CartClient, CartSnapshot } from '@/cart/types';
import { getValidCustomerSession } from '@/auth/customerAccountApi';
import { storefrontFetch } from '@/storefront/liveClient';

type CartPayload = {
  cart?: GraphqlCart | null;
  userErrors?: { message?: string | null }[] | null;
  warnings?: { message?: string | null }[] | null;
};

async function readCartPayload(
  payload: CartPayload | null | undefined,
  fallback: string,
  client: CartClient & {
    removeLines: (cartId: string, lineIds: string[]) => Promise<CartSnapshot>;
  },
): Promise<CartSnapshot> {
  if (payload?.userErrors?.length) {
    throw new Error(cartErrorMessage(payload.userErrors, fallback));
  }
  const cart = mapCart(payload?.cart);
  if (!cart) {
    throw new Error(fallback);
  }
  const blocked = webOnlyCartLines(payload?.cart);
  if (blocked.length > 0) {
    return client.removeLines(cart.id, blocked);
  }
  return { ...cart, warnings: warningMessages(payload?.warnings) };
}

export function createLiveCartClient(): CartClient & {
  removeLines: (cartId: string, lineIds: string[]) => Promise<CartSnapshot>;
} {
  const client: CartClient & {
    removeLines: (cartId: string, lineIds: string[]) => Promise<CartSnapshot>;
  } = {
    async getCart(id: string) {
      const data = await storefrontFetch<{ cart: GraphqlCart | null }>(CART_QUERY, {
        id,
      });
      const cart = mapCart(data.cart);
      if (!cart) {
        return null;
      }
      const blocked = webOnlyCartLines(data.cart);
      if (blocked.length > 0) {
        return client.removeLines(cart.id, blocked);
      }
      return cart;
    },
    async createCart(variantId: string, quantity: number) {
      const session = await getValidCustomerSession();
      const data = await storefrontFetch<{ cartCreate: CartPayload }>(
        CART_CREATE_MUTATION,
        {
          input: {
            lines: [{ merchandiseId: variantId, quantity }],
            buyerIdentity: session
              ? { customerAccessToken: session.accessToken }
              : undefined,
          },
        },
      );
      return readCartPayload(data.cartCreate, 'Unable to create a bag', client);
    },
    async addLine(cartId: string, variantId: string, quantity: number) {
      const data = await storefrontFetch<{ cartLinesAdd: CartPayload }>(
        CART_LINES_ADD_MUTATION,
        { cartId, lines: [{ merchandiseId: variantId, quantity }] },
      );
      return readCartPayload(data.cartLinesAdd, 'Unable to add that piece', client);
    },
    async updateLine(cartId: string, lineId: string, quantity: number) {
      const data = await storefrontFetch<{ cartLinesUpdate: CartPayload }>(
        CART_LINES_UPDATE_MUTATION,
        { cartId, lines: [{ id: lineId, quantity }] },
      );
      return readCartPayload(
        data.cartLinesUpdate,
        'Unable to update that quantity',
        client,
      );
    },
    async removeLine(cartId: string, lineId: string) {
      return client.removeLines(cartId, [lineId]);
    },
    async removeLines(cartId: string, lineIds: string[]) {
      const data = await storefrontFetch<{ cartLinesRemove: CartPayload }>(
        CART_LINES_REMOVE_MUTATION,
        { cartId, lineIds },
      );
      return readCartPayload(data.cartLinesRemove, 'Unable to remove that piece', client);
    },
    async updateDiscountCodes(cartId: string, codes: string[]) {
      const data = await storefrontFetch<{ cartDiscountCodesUpdate: CartPayload }>(
        CART_DISCOUNT_MUTATION,
        { cartId, discountCodes: codes },
      );
      return readCartPayload(
        data.cartDiscountCodesUpdate,
        'Unable to apply that code',
        client,
      );
    },
    async updateBuyerIdentity(cartId: string, customerAccessToken: string | null) {
      const data = await storefrontFetch<{ cartBuyerIdentityUpdate: CartPayload }>(
        CART_BUYER_IDENTITY_MUTATION,
        {
          cartId,
          buyerIdentity: { customerAccessToken },
        },
      );
      return readCartPayload(
        data.cartBuyerIdentityUpdate,
        'Unable to attach the signed-in customer',
        client,
      );
    },
  };
  return client;
}
