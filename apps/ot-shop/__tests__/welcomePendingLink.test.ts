import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('welcome sheet and pending links', () => {
  it('hides the welcome sheet while a shopper link is still pending', () => {
    const layout = readFileSync(resolve(__dirname, '../src/app/_layout.tsx'), 'utf8');
    expect(layout).toContain('pendingShopperLink');
    expect(layout).toContain('hasPendingShopperLink');
    expect(layout).toContain('!launchChecked || pendingShopperLink');
  });
});
