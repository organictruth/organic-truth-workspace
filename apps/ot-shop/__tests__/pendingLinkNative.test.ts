import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('native pending link holder', () => {
  const source = readFileSync(
    resolve(
      __dirname,
      '../modules/ot-pending-link/android/src/main/java/expo/modules/otpendinglink/OtPendingLinkModule.kt',
    ),
    'utf8',
  );

  it('stores only shopper VIEW links and ignores the sign-in callback', () => {
    expect(source).toContain('Intent.ACTION_VIEW');
    expect(source).toContain('"product", "collection", "seasonal"');
    expect(source).not.toContain('"callback"');
  });

  it('expires a pending link and clears it on a plain launcher start', () => {
    expect(source).toContain('TTL_MS = 8000L');
    expect(source).toContain('Intent.ACTION_MAIN');
    expect(source).toContain('Intent.CATEGORY_LAUNCHER');
    expect(source).toContain('fun clear()');
  });
});
