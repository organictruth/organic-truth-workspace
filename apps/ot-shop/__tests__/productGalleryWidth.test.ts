import { productGalleryWidth } from '@/catalog/productGalleryWidth';

describe('product gallery width', () => {
  it('uses the full window width for an edge-to-edge gallery', () => {
    expect(productGalleryWidth(360)).toBe(360);
    expect(productGalleryWidth(411)).toBe(411);
  });
});
