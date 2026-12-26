import bundled from '@/remoteConfig/bundled.json';
import {
  filterHeroBanners,
  filterInAppMessages,
  matchesAudience,
} from '@/remoteConfig/filter';
import { loadRemoteConfig } from '@/remoteConfig/load';
import { parseRemoteConfig } from '@/remoteConfig/parse';
import type { RemoteConfigDocument } from '@/remoteConfig/types';

const document = parseRemoteConfig(bundled) as RemoteConfigDocument;

describe('remote config hero fields', () => {
  it('reads optional snake_case hero fields and defaults the scrim to dark', () => {
    const parsed = parseRemoteConfig({
      version: 1,
      heroBanners: [
        {
          id: 'hero-live',
          title: 'Fallback title',
          headline: 'Quiet pieces',
          image_url: 'https://cdn.example/hero.jpg',
          image_url_landscape: 'https://cdn.example/hero-wide.jpg',
          product_handle: 'linen-throw',
          alt: 'Folded linen throw',
          start: '2026-11-01',
          end: '2027-01-10',
        },
      ],
      seasonalTabs: [],
    });

    expect(parsed?.heroBanners[0]).toMatchObject({
      title: 'Quiet pieces',
      imageUrl: 'https://cdn.example/hero.jpg',
      imageUrlLandscape: 'https://cdn.example/hero-wide.jpg',
      productHandle: 'linen-throw',
      ctaHref: '/product/linen-throw',
      alt: 'Folded linen throw',
      scrim: 'dark',
    });
  });
});

describe('remote config filtering', () => {
  it('keeps only hero banners inside the date window', () => {
    const winter = filterHeroBanners(
      document.heroBanners,
      new Date('2026-12-26T17:00:00Z'),
    );
    expect(winter.map((banner) => banner.id)).toEqual([
      'shop-home-crystal-wind-chime',
      'shop-home-pearl-set',
    ]);

    const valentines = filterHeroBanners(
      document.heroBanners,
      new Date('2027-01-11T05:00:00Z'),
    );
    expect(valentines.map((banner) => banner.id)).toEqual([
      'shop-home-crystal-wind-chime',
      'shop-home-pearl-set',
    ]);
  });

  it('filters in-app messages by audience', () => {
    expect(matchesAudience('all', false)).toBe(true);
    expect(matchesAudience('signed-in', false)).toBe(false);
    expect(matchesAudience('signed-out', false)).toBe(true);

    const signedOut = filterInAppMessages(
      document.inAppMessages,
      new Date('2026-12-26T17:00:00Z'),
      false,
    );
    expect(signedOut.map((message) => message.id)).toEqual(['welcome-signed-out']);

    const signedIn = filterInAppMessages(
      document.inAppMessages,
      new Date('2026-12-26T17:00:00Z'),
      true,
    );
    expect(signedIn.map((message) => message.id)).toEqual(['welcome-signed-in']);
  });
});

describe('remote config fallback', () => {
  it('returns bundled defaults when the remote source fails', async () => {
    const snapshot = await loadRemoteConfig({
      source: 'url',
      fetchJson: async () => {
        throw new Error('network down');
      },
    });

    expect(snapshot.source).toBe('fallback');
    expect(snapshot.document.seasonalTabs[0]?.title).toBe('Winter');
  });

  it('uses a valid cache when the remote source fails', async () => {
    const snapshot = await loadRemoteConfig({
      source: 'url',
      fetchJson: async () => {
        throw new Error('network down');
      },
      cache: {
        read: async () =>
          JSON.stringify({
            savedAt: Date.now(),
            document,
          }),
        write: async () => undefined,
      },
    });

    expect(snapshot.source).toBe('cache');
    expect(snapshot.document.perkBanner?.id).toBe('perk-app-preview');
  });

  it('falls back when the remote payload is invalid', async () => {
    const snapshot = await loadRemoteConfig({
      source: 'metaobject',
      fetchMetaobject: async () => ({ nope: true }),
    });
    expect(snapshot.source).toBe('fallback');
  });
});
