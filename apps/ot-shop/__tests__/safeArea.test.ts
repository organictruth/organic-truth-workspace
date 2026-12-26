import { bottomSafePadding } from '@/layout/safeArea';

describe('bottom safe area', () => {
  it('keeps controls above a 3-button navigation bar', () => {
    expect(bottomSafePadding(48, 24)).toBe(72);
  });

  it('keeps controls above a gesture bar', () => {
    expect(bottomSafePadding(16, 24)).toBe(40);
  });

  it('does not subtract a missing inset', () => {
    expect(bottomSafePadding(0, 24)).toBe(24);
  });
});
