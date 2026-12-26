import { isWebOnlyProduct } from '@/storefront/channelFilter';
import { mapImage, mapMoney } from '@/storefront/mapper';
import { DEFAULT_QUANTITY_RULE } from '@/cart/quantity';
import type { CartLine, CartSnapshot } from '@/cart/types';
import type { Money } from '@/storefront/types';

type GraphqlMoney = { amount?: string | null; currencyCode?: string | null } | null;

export type GraphqlCart = {
  id: string;
  checkoutUrl?: string | null;
  totalQuantity?: number | null;
  discountCodes?: { code?: string | null; applicable?: boolean | null }[] | null;
  cost?: {
    subtotalAmount?: GraphqlMoney;
    totalAmount?: GraphqlMoney;
  } | null;
  lines?: {
    nodes?:
      | {
          id: string;
          quantity?: number | null;
          cost?: { totalAmount?: GraphqlMoney } | null;
          merchandise?: {
            id?: string | null;
            title?: string | null;
            availableForSale?: boolean | null;
            quantityRule?: {
              minimum?: number | null;
              maximum?: number | null;
              increment?: number | null;
            } | null;
            image?: { url?: string | null; altText?: string | null } | null;
            price?: GraphqlMoney;
            product?: {
              handle?: string | null;
              title?: string | null;
              tags?: string[] | null;
            } | null;
          } | null;
        }[]
      | null;
  } | null;
};

const ZERO: Money = { amount: '0', currencyCode: 'USD' };

export function mapCart(node: GraphqlCart | null | undefined): CartSnapshot | null {
  if (!node?.id) {
    return null;
  }
  const lines = (node.lines?.nodes ?? [])
    .map(mapCartLine)
    .filter((line): line is CartLine => line !== null)
    .filter((line) => !isWebOnlyProduct(line.tags));

  return {
    id: node.id,
    checkoutUrl: node.checkoutUrl ?? '',
    totalQuantity: lines.reduce((sum, line) => sum + line.quantity, 0),
    lines,
    discountCodes: (node.discountCodes ?? [])
      .filter((item) => item.code)
      .map((item) => ({
        code: item.code ?? '',
        applicable: Boolean(item.applicable),
      })),
    subtotal: mapMoney(node.cost?.subtotalAmount) ?? ZERO,
    total: mapMoney(node.cost?.totalAmount) ?? ZERO,
    warnings: [],
  };
}

function mapCartLine(
  node: NonNullable<NonNullable<GraphqlCart['lines']>['nodes']>[number],
): CartLine | null {
  const merchandise = node.merchandise;
  if (!merchandise?.id || !merchandise.product?.handle || !merchandise.product.title) {
    return null;
  }
  const price = mapMoney(merchandise.price) ?? ZERO;
  return {
    id: node.id,
    variantId: merchandise.id,
    productHandle: merchandise.product.handle,
    title: merchandise.product.title,
    variantTitle: merchandise.title ?? 'Default Title',
    quantity: node.quantity ?? 1,
    availableForSale: Boolean(merchandise.availableForSale),
    quantityRule: {
      minimum: merchandise.quantityRule?.minimum ?? DEFAULT_QUANTITY_RULE.minimum,
      maximum: merchandise.quantityRule?.maximum ?? null,
      increment: merchandise.quantityRule?.increment ?? DEFAULT_QUANTITY_RULE.increment,
    },
    price,
    lineTotal: mapMoney(node.cost?.totalAmount) ?? price,
    image: mapImage(merchandise.image),
    tags: merchandise.product.tags ?? [],
  };
}

export function cartHasSoldOutLines(cart: CartSnapshot | null): boolean {
  return Boolean(cart?.lines.some((line) => !line.availableForSale));
}

export function webOnlyCartLines(node: GraphqlCart | null | undefined): string[] {
  return (node?.lines?.nodes ?? [])
    .filter((line) => isWebOnlyProduct(line.merchandise?.product?.tags))
    .map((line) => line.id);
}
