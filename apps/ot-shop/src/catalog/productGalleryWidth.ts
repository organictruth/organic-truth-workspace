export const PRODUCT_GALLERY_MAX_WIDTH = 560;

export function productGalleryWidth(windowWidth: number): number {
  return Math.min(windowWidth, PRODUCT_GALLERY_MAX_WIDTH);
}
