import { tabBarContentInset } from '@/layout/tabInset';

describe('tab bar content inset', () => {
  it('clears the floating phone tab bar and the home indicator', () => {
    expect(tabBarContentInset(34, 390)).toBeGreaterThan(64 + 34);
  });

  it('uses a smaller inset when the tab bar sits at the top', () => {
    expect(tabBarContentInset(0, 820)).toBe(48);
  });
});
