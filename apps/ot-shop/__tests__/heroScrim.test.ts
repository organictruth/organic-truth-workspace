import { contrastRatio, WCAG_AA_TEXT } from '@/theme/contrast';
import { heroScrimGuaranteedBackground, heroScrimTextColor } from '@/theme/heroScrim';

describe('hero scrim contrast', () => {
  it('keeps dark-scrim title and CTA at AA over a worst-case light image', () => {
    // Assumes a white photo under the espresso scrim at the guaranteed bottom opacity.
    const background = heroScrimGuaranteedBackground('dark');
    expect(contrastRatio(heroScrimTextColor('dark'), background)).toBeGreaterThanOrEqual(
      WCAG_AA_TEXT,
    );
  });

  it('keeps light-scrim title and CTA at AA over a worst-case dark image', () => {
    // Assumes a black photo under the linen scrim at the guaranteed bottom opacity.
    const background = heroScrimGuaranteedBackground('light');
    expect(contrastRatio(heroScrimTextColor('light'), background)).toBeGreaterThanOrEqual(
      WCAG_AA_TEXT,
    );
  });
});
