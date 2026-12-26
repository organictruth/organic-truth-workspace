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

describe('remote config filtering', () => {
  it('keeps only hero banners inside the date window', () => {
    const winter = filterHeroBanners(
      document.heroBanners,
      new Date('2026-12-26T17:00:00Z'),
    );
    expect(winter.map((banner) => banner.id)).toEqual(['hero-example-winter']);

    const valentines = filterHeroBanners(
      document.heroBanners,
      new Date('2027-01-11T05:00:00Z'),
    );
    expect(valentines.map((banner) => banner.id)).toEqual(['hero-example-valentines']);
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
