import { isDateInWindow, resolveSeasonalTab } from '@/seasonal/resolveSeasonalTab';
import { canSeeEarlyAccess, filterPerkBanners } from '@/remoteConfig/filter';
import { routeFromNotificationData } from '@/notifications/push';
import { metaobjectFieldsToConfig } from '@/remoteConfig/load';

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
  it('returns Winter on 26 Dec 2026 in America/Detroit', () => {
    const tab = resolveSeasonalTab(new Date('2026-12-26T17:00:00Z'), campaigns);
    expect(tab.title).toBe('Winter');
    expect(tab.collectionHandle).toBe('example-winter');
    expect(tab.isActive).toBe(true);
  });

  it('keeps Winter through the last Detroit moment of 10 Jan 2027', () => {
    expect(resolveSeasonalTab(new Date('2027-01-11T04:59:59Z'), campaigns).title).toBe(
      'Winter',
    );
  });

  it("switches to Valentine's at the Detroit start of 11 Jan 2027", () => {
    const tab = resolveSeasonalTab(new Date('2027-01-11T05:00:00Z'), campaigns);
    expect(tab.title).toBe("Valentine's");
    expect(tab.collectionHandle).toBe('example-valentines');
  });

  it('falls back when no campaign window matches', () => {
    const tab = resolveSeasonalTab(new Date('2027-06-01T16:00:00Z'), campaigns);
    expect(tab.title).toBe('Trending');
    expect(tab.isActive).toBe(false);
  });
});

describe('isDateInWindow', () => {
  it('treats start and end dates as inclusive in America/Detroit', () => {
    expect(
      isDateInWindow(new Date('2026-11-01T04:00:00Z'), '2026-11-01', '2027-01-10'),
    ).toBe(true);
    expect(
      isDateInWindow(new Date('2027-01-11T04:59:59Z'), '2026-11-01', '2027-01-10'),
    ).toBe(true);
    expect(
      isDateInWindow(new Date('2026-11-01T03:59:59Z'), '2026-11-01', '2027-01-10'),
    ).toBe(false);
  });
});

describe('early access and notification routes', () => {
  it('shows a tagged perk only to signed-in customers with the tag', () => {
    const banners = [
      {
        id: 'perk-app-early-access',
        text: 'App early access for invited customers',
        href: '/seasonal',
        start: '2026-01-01',
        end: '2027-12-31',
        audience: 'signed-in' as const,
        requiredTag: 'app-early-access',
      },
    ];
    const now = new Date('2026-12-26T17:00:00Z');
    expect(filterPerkBanners(banners, now, false, ['app-early-access'])).toHaveLength(0);
    expect(filterPerkBanners(banners, now, true, [])).toHaveLength(0);
    expect(filterPerkBanners(banners, now, true, ['app-early-access'])).toHaveLength(1);
    expect(canSeeEarlyAccess(['app-early-access'])).toBe(true);
  });

  it('maps notification payloads to app routes', () => {
    expect(routeFromNotificationData({ screen: 'product', handle: 'soap' })).toBe(
      '/product/soap',
    );
    expect(routeFromNotificationData({ screen: 'collection', handle: 'gifts' })).toBe(
      '/collection/gifts',
    );
    expect(routeFromNotificationData({ screen: 'seasonal' })).toBe('/seasonal');
  });

  it('fills missing live metaobject fields from the bundled Winter defaults', () => {
    const config = metaobjectFieldsToConfig(
      [
        { key: 'title', value: 'Winter' },
        { key: 'collection_handle', value: '' },
        { key: 'hero', value: '   ' },
        { key: 'start', value: '2026-11-01' },
        { key: 'end', value: '2027-01-10' },
        { key: 'audience', value: 'all' },
      ],
      new Date('2026-12-26T17:00:00Z'),
    ) as {
      seasonalTabs: {
        title: string;
        collectionHandle: string;
        liveCollectionHandle?: string;
        heroTitle?: string;
      }[];
      heroBanners: { title: string }[];
    };
    const winter = config.seasonalTabs.find((tab) => tab.title === 'Winter');
    expect(winter?.collectionHandle).toBe('example-winter');
    expect(winter?.liveCollectionHandle).toBe('gifts-under-50');
    expect(winter?.heroTitle).toBe('Quiet pieces for everyday rooms');
    expect(config.heroBanners[0]?.title).toBe('Quiet pieces for everyday rooms');
  });

  it("uses the bundled Valentine's schedule when the live Winter window has expired", () => {
    const config = metaobjectFieldsToConfig(
      [
        { key: 'title', value: 'Winter' },
        { key: 'start', value: '2026-11-01' },
        { key: 'end', value: '2027-01-10' },
        { key: 'audience', value: 'all' },
      ],
      new Date('2027-01-11T05:00:00Z'),
    ) as { seasonalTabs: { title: string; start: string }[] };
    const active = config.seasonalTabs.find((tab) => tab.start === '2027-01-11');
    expect(active?.title).toBe("Valentine's");
  });

  it('treats a missing early-access tag as no early access', () => {
    expect(canSeeEarlyAccess([])).toBe(false);
  });
});
