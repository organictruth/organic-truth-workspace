import { isDateInWindow, resolveSeasonalTab } from '@/seasonal/resolveSeasonalTab';

const campaigns = [
  {
    title: 'Winter',
    collectionHandle: 'example-winter',
    start: '2026-11-01',
    end: '2027-01-10',
  },
  {
    title: "Valentine's",
    collectionHandle: 'example-valentines',
    start: '2027-01-11',
    end: '2027-02-14',
  },
];

describe('resolveSeasonalTab', () => {
  it('returns Winter on 26 Dec 2026', () => {
    const tab = resolveSeasonalTab(new Date(2026, 11, 26), campaigns);
    expect(tab.title).toBe('Winter');
    expect(tab.collectionHandle).toBe('example-winter');
    expect(tab.isActive).toBe(true);
  });

  it('keeps Winter through 10 Jan 2027', () => {
    expect(resolveSeasonalTab(new Date(2027, 0, 10), campaigns).title).toBe('Winter');
  });

  it("switches to Valentine's on 11 Jan 2027", () => {
    const tab = resolveSeasonalTab(new Date(2027, 0, 11), campaigns);
    expect(tab.title).toBe("Valentine's");
    expect(tab.collectionHandle).toBe('example-valentines');
  });

  it('falls back when no campaign window matches', () => {
    const tab = resolveSeasonalTab(new Date(2027, 5, 1), campaigns);
    expect(tab.title).toBe('Trending');
    expect(tab.isActive).toBe(false);
  });
});

describe('isDateInWindow', () => {
  it('treats start and end dates as inclusive', () => {
    expect(isDateInWindow(new Date(2026, 10, 1), '2026-11-01', '2027-01-10')).toBe(true);
    expect(isDateInWindow(new Date(2027, 0, 10), '2026-11-01', '2027-01-10')).toBe(true);
    expect(isDateInWindow(new Date(2026, 9, 31), '2026-11-01', '2027-01-10')).toBe(false);
  });
});
