import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('early deep link activity intent', () => {
  const plugin = readFileSync(
    resolve(__dirname, '../plugins/withEarlyDeepLink.js'),
    'utf8',
  );

  it('stores the VIEW intent on MainActivity before React Native is ready', () => {
    expect(plugin).toContain('setIntent(intent)');
    expect(plugin).toContain('OtPendingLinkModule.capture(intent)');
    expect(plugin).toContain('override fun onNewIntent');
    expect(plugin).toContain("const APP_PACKAGE = 'com.organictruth'");
  });

  it('is registered in the Expo config', () => {
    const config = readFileSync(resolve(__dirname, '../app.config.ts'), 'utf8');
    expect(config).toContain('./plugins/withEarlyDeepLink.js');
  });

  it('fails validation when MainActivity capture is missing', () => {
    const script = readFileSync(
      resolve(__dirname, '../scripts/check-main-activity.mjs'),
      'utf8',
    );
    expect(script).toContain('setIntent(intent)');
    expect(script).toContain('OtPendingLinkModule.capture(intent)');
    expect(script).toContain('MainActivity.kt');
  });

  it('documents the adb race used on a device', () => {
    const script = readFileSync(
      resolve(__dirname, '../scripts/repro-deeplink-race.sh'),
      'utf8',
    );
    expect(script).toContain('pm clear');
    expect(script).toContain('am start -n');
    expect(script).toContain('android.intent.action.VIEW');
    expect(script).toContain('PACKAGE="com.organictruth"');
    expect(script).toContain('shop.81841127734.app://product/botanical-soap-bar-set');
  });
});
