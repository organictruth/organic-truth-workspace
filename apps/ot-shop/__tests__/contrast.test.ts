import { contrastRatio, WCAG_AA_TEXT } from '@/theme/contrast';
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
});
