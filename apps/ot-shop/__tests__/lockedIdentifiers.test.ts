import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import {
  APP_BUILD_NUMBER,
  APP_VERSION,
  APP_VERSION_CODE,
  LOCKED_ANDROID_PACKAGE,
  LOCKED_BUNDLE_ID,
  LOCKED_BUNDLE_ID_SHA256,
  LOCKED_URL_SCHEME,
} from '@/config/identifiers';

describe('locked store identifiers', () => {
  const source = readFileSync(resolve(__dirname, '../app.config.ts'), 'utf8');

  it('keeps the final bundle ID, Android package, and URL scheme', () => {
    expect(LOCKED_BUNDLE_ID).toBe('com.organictruth');
    expect(LOCKED_ANDROID_PACKAGE).toBe('com.organictruth');
    expect(LOCKED_URL_SCHEME).toBe('shop.81841127734.app');
    expect(createHash('sha256').update(LOCKED_BUNDLE_ID).digest('hex')).toBe(
      LOCKED_BUNDLE_ID_SHA256,
    );
    expect(createHash('sha256').update(LOCKED_ANDROID_PACKAGE).digest('hex')).toBe(
      LOCKED_BUNDLE_ID_SHA256,
    );
    expect(source).toContain("bundleIdentifier: 'com.organictruth'");
    expect(source).toContain("package: 'com.organictruth'");
    expect(source).toContain("const AUTH_SCHEME = 'shop.81841127734.app'");
    expect(source).not.toContain('shop.organictruth.app');
  });

  it('keeps the week 6 version and build number', () => {
    expect(APP_VERSION).toBe('0.7.3');
    expect(APP_BUILD_NUMBER).toBe('23');
    expect(APP_VERSION_CODE).toBe(23);
    expect(source).toContain("version: '0.7.3'");
    expect(source).toContain("buildNumber: '23'");
    expect(source).toContain('versionCode: 23');
  });
});
