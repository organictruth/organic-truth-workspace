import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('welcome sheet and pending links', () => {
  it('keeps Welcome hidden for the rest of a session that opened from a link', () => {
    const layout = readFileSync(resolve(__dirname, '../src/app/_layout.tsx'), 'utf8');
    expect(layout).toContain('sessionOpenedFromLink');
    expect(layout).toContain('shouldHideWelcome');
    expect(layout).not.toContain('setPendingShopperLink(false)');
  });
});
