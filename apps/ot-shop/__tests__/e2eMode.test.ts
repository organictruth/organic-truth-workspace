import {
  shouldSuppressE2EPrompts,
  shouldSuppressPushPrompt,
  shouldSuppressWelcome,
} from '@/e2e/mode';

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

  it('toggles the welcome sheet and the push prompt independently', () => {
    expect(shouldSuppressWelcome({ otE2E: true, otShowWelcome: true }, true)).toBe(false);
    expect(shouldSuppressPushPrompt({ otE2E: true, otShowWelcome: true }, true)).toBe(
      true,
    );
    expect(shouldSuppressWelcome({ otE2E: true, otShowPushPrompt: true }, true)).toBe(
      true,
    );
    expect(shouldSuppressPushPrompt({ otE2E: true, otShowPushPrompt: true }, true)).toBe(
      false,
    );
  });

  it('leaves normal launches unchanged', () => {
    expect(shouldSuppressE2EPrompts({}, false)).toBe(false);
  });
});
