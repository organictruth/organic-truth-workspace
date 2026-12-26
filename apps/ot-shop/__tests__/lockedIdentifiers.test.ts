import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import {
  APP_BUILD_NUMBER,
  APP_VERSION,
  APP_VERSION_CODE,
  LOCKED_ANDROID_PACKAGE,
  LOCKED_BUNDLE_ID,
  LOCKED_URL_SCHEME,
} from '@/config/identifiers';

describe('locked store identifiers', () => {
  const source = readFileSync(resolve(__dirname, '../app.config.ts'), 'utf8');

  it('keeps the proposed bundle ID, Android package, and URL scheme', () => {
    expect(LOCKED_BUNDLE_ID).toBe('shop.organictruth.app');
    expect(LOCKED_ANDROID_PACKAGE).toBe('shop.organictruth.app');
    expect(LOCKED_URL_SCHEME).toBe('shop.81841127734.app');
    expect(source).toContain("bundleIdentifier: 'shop.organictruth.app'");
    expect(source).toContain("package: 'shop.organictruth.app'");
    expect(source).toContain("const AUTH_SCHEME = 'shop.81841127734.app'");
  });

  it('keeps the week 6 version and build number', () => {
    expect(APP_VERSION).toBe('0.6.11');
    expect(APP_BUILD_NUMBER).toBe('17');
    expect(APP_VERSION_CODE).toBe(17);
    expect(source).toContain("version: '0.6.11'");
    expect(source).toContain("buildNumber: '17'");
    expect(source).toContain('versionCode: 17');
  });
});
