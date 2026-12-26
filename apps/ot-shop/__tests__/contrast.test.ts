import { contrastRatio, WCAG_AA_TEXT } from '@/theme/contrast';
import { heroScrimGuaranteedBackground, heroScrimTextColor } from '@/theme/heroScrim';
import { decorativeOnlyPairs, textContrastPairs } from '@/theme/tokens';

describe('WCAG AA contrast', () => {
  it.each(textContrastPairs)(
    '$name meets 4.5:1 for text',
    ({ foreground, background }) => {
      expect(contrastRatio(foreground, background)).toBeGreaterThanOrEqual(WCAG_AA_TEXT);
    },
  );

  it.each(decorativeOnlyPairs)(
    '$name stays below text contrast and is decoration only',
    ({ foreground, background }) => {
      expect(contrastRatio(foreground, background)).toBeLessThan(WCAG_AA_TEXT);
    },
  );

  it('keeps hero title and CTA at AA on the guaranteed scrim region', () => {
    // Dark scrim assumes a worst-case white image under the espresso gradient.
    expect(
      contrastRatio(heroScrimTextColor('dark'), heroScrimGuaranteedBackground('dark')),
    ).toBeGreaterThanOrEqual(WCAG_AA_TEXT);
    // Light scrim assumes a worst-case black image under the linen gradient.
    expect(
      contrastRatio(heroScrimTextColor('light'), heroScrimGuaranteedBackground('light')),
    ).toBeGreaterThanOrEqual(WCAG_AA_TEXT);
  });
});
