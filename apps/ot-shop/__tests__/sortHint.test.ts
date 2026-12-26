import { shouldShowSortHint } from '@/layout/sortHint';

describe('sort chip scroll hint', () => {
  it('shows the hint when the row can scroll further', () => {
    expect(
      shouldShowSortHint({ contentWidth: 520, viewportWidth: 360, offsetX: 0 }),
    ).toBe(true);
  });

  it('hides the hint when the row fits or is scrolled to the end', () => {
    expect(
      shouldShowSortHint({ contentWidth: 320, viewportWidth: 360, offsetX: 0 }),
    ).toBe(false);
    expect(
      shouldShowSortHint({ contentWidth: 520, viewportWidth: 360, offsetX: 160 }),
    ).toBe(false);
  });

  it('still shows the hint at a narrow width and large text', () => {
    expect(
      shouldShowSortHint({ contentWidth: 640, viewportWidth: 384, offsetX: 0 }),
    ).toBe(true);
  });
});
