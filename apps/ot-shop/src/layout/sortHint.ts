export const SORT_HINT_END_TOLERANCE = 8;

export type SortHintMetrics = {
  contentWidth: number;
  viewportWidth: number;
  offsetX: number;
  contentInsetLeft?: number;
  contentInsetRight?: number;
  paddingRight?: number;
};

export function shouldShowSortHint(input: SortHintMetrics): boolean {
  if (input.viewportWidth <= 0 || input.contentWidth <= 0) {
    return false;
  }

  const insetLeft = input.contentInsetLeft ?? 0;
  const insetRight = input.contentInsetRight ?? 0;
  const paddingRight = input.paddingRight ?? 0;
  const contentEnd = input.contentWidth + paddingRight + insetRight;
  const viewport = input.viewportWidth;

  if (contentEnd + insetLeft <= viewport + 1) {
    return false;
  }

  const visibleEnd = input.offsetX + viewport;
  return visibleEnd < contentEnd - SORT_HINT_END_TOLERANCE;
}
