import { spacing } from '@/theme/tokens';

export const MIN_PRODUCT_CARD_WIDTH = 140;
export const PRODUCT_GRID_GAP = spacing.lg;
export const PRODUCT_GRID_PADDING = spacing.lg;

export function productColumnCount(widthDp: number, fontScale: number): number {
  const scale = Math.min(Math.max(fontScale, 1), 1.3);
  void scale;
  if (widthDp >= 768) {
    return 3;
  }
  const contentWidth = widthDp - PRODUCT_GRID_PADDING * 2;
  const twoColumns = MIN_PRODUCT_CARD_WIDTH * 2 + PRODUCT_GRID_GAP;
  return contentWidth >= twoColumns ? 2 : 1;
}

export function productCardWidth(widthDp: number, fontScale: number): number {
  const columns = productColumnCount(widthDp, fontScale);
  const contentWidth = Math.min(widthDp, 960) - PRODUCT_GRID_PADDING * 2;
  return Math.floor(
    (contentWidth - PRODUCT_GRID_GAP * (columns - 1)) / Math.max(columns, 1),
  );
}
