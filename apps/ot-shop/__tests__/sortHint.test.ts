import { shouldShowSortHint, SORT_HINT_END_TOLERANCE } from '@/layout/sortHint';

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

  it('treats a near-end offset as the end within the tolerance', () => {
    const contentWidth = 520;
    const viewportWidth = 360;
    const endOffset = contentWidth - viewportWidth;

    expect(
      shouldShowSortHint({
        contentWidth,
        viewportWidth,
        offsetX: endOffset - (SORT_HINT_END_TOLERANCE - 1),
      }),
    ).toBe(false);
    expect(
      shouldShowSortHint({
        contentWidth,
        viewportWidth,
        offsetX: endOffset - (SORT_HINT_END_TOLERANCE + 4),
      }),
    ).toBe(true);
  });

  it('accounts for trailing inset and padding when detecting the end', () => {
    expect(
      shouldShowSortHint({
        contentWidth: 520,
        viewportWidth: 360,
        offsetX: 160,
        contentInsetRight: 12,
      }),
    ).toBe(true);
    expect(
      shouldShowSortHint({
        contentWidth: 520,
        viewportWidth: 360,
        offsetX: 172,
        contentInsetRight: 12,
      }),
    ).toBe(false);
    expect(
      shouldShowSortHint({
        contentWidth: 500,
        viewportWidth: 360,
        offsetX: 156,
        paddingRight: 16,
      }),
    ).toBe(false);
    expect(
      shouldShowSortHint({
        contentWidth: 500,
        viewportWidth: 360,
        offsetX: 140,
        paddingRight: 16,
      }),
    ).toBe(true);
  });
});
