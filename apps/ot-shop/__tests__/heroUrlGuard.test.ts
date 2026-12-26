import { metaobjectFieldsToConfig } from '@/remoteConfig/load';
import { parseRemoteConfig } from '@/remoteConfig/parse';
import { displayText, httpImageUrl, looksLikeUrlOrPath } from '@/remoteConfig/safeText';
import { resolveSeasonalTab } from '@/seasonal/resolveSeasonalTab';
import type { RemoteConfigDocument } from '@/remoteConfig/types';

const LIVE_HERO_URL =
  'https://cdn.shopify.com/s/files/1/0818/4112/7734/files/winter-A-fox-navy-desktop-notag-clean.jpg?v=1798295721';

describe('hero URL guard', () => {
  it('treats the live Winter hero field as an image, not a headline', () => {
    expect(looksLikeUrlOrPath(LIVE_HERO_URL)).toBe(true);
    expect(httpImageUrl(LIVE_HERO_URL)).toBe(LIVE_HERO_URL);
    expect(displayText(LIVE_HERO_URL, 'Fox under the moon')).toBe('Fox under the moon');

    const config = metaobjectFieldsToConfig(
      [
        { key: 'title', value: 'Winter' },
        { key: 'hero', value: LIVE_HERO_URL },
        { key: 'start', value: '2026-11-01' },
        { key: 'end', value: '2027-01-10' },
        { key: 'audience', value: 'all' },
      ],
      new Date('2026-12-26T17:00:00Z'),
    ) as RemoteConfigDocument;

    const winter = resolveSeasonalTab(
      new Date('2026-12-26T17:00:00Z'),
      config.seasonalTabs,
    );
    expect(winter.heroTitle).toBe('Fox under the moon');
    expect(winter.headline).toBe('Fox under the moon');
    expect(winter.imageUrl).toBe(LIVE_HERO_URL);
    expect(winter.heroImageUrl).toBe(LIVE_HERO_URL);
    expect(winter.scrim).toBe('dark');
    expect(winter.imageKey).toBe('seasonal-winter-fox-sweatshirt-portrait');
  });

  it('keeps the bundled fox and heart heroes when no live image is set', () => {
    const winter = metaobjectFieldsToConfig(
      [
        { key: 'title', value: 'Winter' },
        { key: 'hero', value: '' },
        { key: 'start', value: '2026-11-01' },
        { key: 'end', value: '2027-01-10' },
        { key: 'audience', value: 'all' },
      ],
      new Date('2026-12-26T17:00:00Z'),
    ) as RemoteConfigDocument;
    const winterTab = winter.seasonalTabs.find((tab) => tab.title === 'Winter');
    expect(winterTab?.headline).toBe('Fox under the moon');
    expect(winterTab?.imageUrl).toBeUndefined();
    expect(winterTab?.imageKey).toBe('seasonal-winter-fox-sweatshirt-portrait');

    const valentine = metaobjectFieldsToConfig(
      [
        { key: 'title', value: "Valentine's" },
        { key: 'start', value: '2027-01-11' },
        { key: 'end', value: '2027-02-14' },
        { key: 'audience', value: 'all' },
      ],
      new Date('2027-01-11T17:00:00Z'),
    ) as RemoteConfigDocument;
    const valentineTab = valentine.seasonalTabs.find(
      (tab) => tab.title === "Valentine's",
    );
    expect(valentineTab?.headline).toBe('Hearts in red and gold');
    expect(valentineTab?.imageUrl).toBeUndefined();
    expect(valentineTab?.imageKey).toBe('seasonal-valentines-heart-jewelry-set-portrait');
    expect(valentineTab?.scrim).toBe('light');
  });

  it('reads image_url, image_url_landscape, and headline from the live metaobject', () => {
    const config = metaobjectFieldsToConfig(
      [
        { key: 'title', value: 'Winter' },
        { key: 'headline', value: 'A quieter winter' },
        { key: 'hero', value: LIVE_HERO_URL },
        { key: 'image_url', value: 'https://cdn.shopify.com/s/files/1/hero.jpg' },
        {
          key: 'image_url_landscape',
          value: 'https://cdn.shopify.com/s/files/1/hero-wide.jpg',
        },
        { key: 'scrim', value: 'light' },
        { key: 'start', value: '2026-11-01' },
        { key: 'end', value: '2027-01-10' },
        { key: 'audience', value: 'all' },
      ],
      new Date('2026-12-26T17:00:00Z'),
    ) as RemoteConfigDocument;
    const winter = config.seasonalTabs.find((tab) => tab.title === 'Winter');
    expect(winter?.headline).toBe('A quieter winter');
    expect(winter?.imageUrl).toBe('https://cdn.shopify.com/s/files/1/hero.jpg');
    expect(winter?.imageUrlLandscape).toBe(
      'https://cdn.shopify.com/s/files/1/hero-wide.jpg',
    );
    expect(winter?.scrim).toBe('light');
  });

  it('does not render a payload title that is only an image URL', () => {
    const parsed = parseRemoteConfig({
      version: 1,
      heroBanners: [
        {
          id: 'shop-live',
          title: LIVE_HERO_URL,
          imageKey: 'shop-home-01-crystal-wind-chime-portrait',
          start: '2026-11-01',
          end: '2027-01-10',
        },
      ],
      seasonalTabs: [
        {
          title: 'Winter',
          collectionHandle: 'example-winter',
          start: '2026-11-01',
          end: '2027-01-10',
          hero: LIVE_HERO_URL,
          headline: LIVE_HERO_URL,
        },
      ],
    });

    expect(parsed?.heroBanners[0]?.title).toBe('');
    expect(parsed?.heroBanners[0]?.imageUrl).toBe(LIVE_HERO_URL);
    expect(parsed?.seasonalTabs[0]?.headline).toBeUndefined();
    expect(parsed?.seasonalTabs[0]?.imageUrl).toBe(LIVE_HERO_URL);
    expect(displayText(parsed?.heroBanners[0]?.title)).toBe('');
  });
});
