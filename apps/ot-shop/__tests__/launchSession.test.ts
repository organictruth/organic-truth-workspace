import {
  noteLaunchUrl,
  resetLaunchSession,
  sessionOpenedFromLink,
  shouldHideWelcome,
} from '@/linking/launchSession';

describe('welcome after a startup link', () => {
  beforeEach(() => {
    resetLaunchSession();
  });

  it('keeps Welcome hidden after the product route clears the pending link', () => {
    noteLaunchUrl('shop.81841127734.app://product/botanical-soap-bar-set');
    expect(sessionOpenedFromLink()).toBe(true);
    expect(
      shouldHideWelcome({
        launchChecked: true,
        openedFromLink: sessionOpenedFromLink(),
        suppressWelcome: false,
      }),
    ).toBe(true);

    // Consuming the pending URL must not clear the session flag.
    expect(sessionOpenedFromLink()).toBe(true);
    expect(
      shouldHideWelcome({
        launchChecked: true,
        openedFromLink: true,
        suppressWelcome: false,
      }),
    ).toBe(true);
  });

  it('allows Welcome on a launch that had no link', () => {
    expect(
      shouldHideWelcome({
        launchChecked: true,
        openedFromLink: false,
        suppressWelcome: false,
      }),
    ).toBe(false);
  });
});
