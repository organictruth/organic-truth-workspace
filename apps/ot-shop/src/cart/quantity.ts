import type { QuantityRule } from '@/cart/types';

export const DEFAULT_QUANTITY_RULE: QuantityRule = {
  minimum: 1,
  maximum: null,
  increment: 1,
};

export function clampQuantity(
  quantity: number,
  rule: QuantityRule = DEFAULT_QUANTITY_RULE,
): number {
  const increment = Math.max(1, rule.increment || 1);
  const minimum = Math.max(increment, rule.minimum || increment);
  const maximum = rule.maximum && rule.maximum > 0 ? rule.maximum : null;
  if (!Number.isFinite(quantity) || quantity <= 0) {
    return 0;
  }
  let next = Math.max(minimum, Math.round(quantity / increment) * increment);
  if (next < minimum) {
    next = minimum;
  }
  if (maximum !== null && next > maximum) {
    next = Math.floor(maximum / increment) * increment;
  }
  return next;
}

export function nextQuantity(
  current: number,
  direction: 1 | -1,
  rule: QuantityRule = DEFAULT_QUANTITY_RULE,
): number {
  const increment = Math.max(1, rule.increment || 1);
  if (direction < 0 && current - increment < (rule.minimum || 1)) {
    return 0;
  }
  return clampQuantity(current + direction * increment, rule);
}
