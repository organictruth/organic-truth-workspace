import { productCardWidth, productColumnCount } from '@/layout/productGrid';

const widths = [360, 393, 412, 430];
const scales = [1, 1.3];

describe('product column count', () => {
  it.each(widths.flatMap((width) => scales.map((scale) => [width, scale] as const)))(
    'uses 2 columns at %s dp and font scale %s',
    (width, scale) => {
      expect(productColumnCount(width, scale)).toBe(2);
      expect(productCardWidth(width, scale)).toBeGreaterThanOrEqual(140);
    },
  );

  it('keeps the Galaxy S24 at 360 dp on 2 columns', () => {
    expect(productColumnCount(360, 1)).toBe(2);
    expect(productColumnCount(360, 1.3)).toBe(2);
  });
});
