import { shouldSuppressE2EPrompts } from '@/e2e/mode';

describe('e2e prompt suppression', () => {
  it('suppresses prompts for an e2e launch argument or e2e build', () => {
    expect(shouldSuppressE2EPrompts({ otE2E: true }, false)).toBe(true);
    expect(shouldSuppressE2EPrompts({}, true)).toBe(true);
  });

  it('shows prompts when a dedicated flow asks for them', () => {
    expect(shouldSuppressE2EPrompts({ otE2E: true, otShowPrompts: true }, true)).toBe(
      false,
    );
  });

  it('leaves normal launches unchanged', () => {
    expect(shouldSuppressE2EPrompts({}, false)).toBe(false);
  });
});
