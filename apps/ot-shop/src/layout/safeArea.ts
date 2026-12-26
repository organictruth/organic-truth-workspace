export function bottomSafePadding(inset: number, base: number): number {
  return base + Math.max(inset, 0);
}
