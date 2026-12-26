import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

import bundled from '@/remoteConfig/bundled.json';
import { parseRemoteConfig } from '@/remoteConfig/parse';
import { isDateInWindow } from '@/seasonal/resolveSeasonalTab';

const document = parseRemoteConfig(bundled);
const heroDir = resolve(__dirname, '../assets/heroes');

function assetPath(key: string): string {
  return resolve(heroDir, `${key}.jpg`);
}

describe('bundled hero assets', () => {
  it('ships every referenced hero and tile image', () => {
    expect(document).not.toBeNull();
    const keys = new Set<string>();
    for (const banner of document?.heroBanners ?? []) {
      keys.add(banner.imageKey);
      if (banner.imageKeyLandscape) {
        keys.add(banner.imageKeyLandscape);
      }
    }
    for (const tab of document?.seasonalTabs ?? []) {
      if (tab.imageKey) {
        keys.add(tab.imageKey);
      }
      if (tab.imageKeyLandscape) {
        keys.add(tab.imageKeyLandscape);
      }
    }
    for (const tile of [
      ...(document?.collectionTiles ?? []),
      ...(document?.productTiles ?? []),
    ]) {
      keys.add(tile.imageKey);
      if (tile.imageKeyLandscape) {
        keys.add(tile.imageKeyLandscape);
      }
    }

    expect(keys.size).toBe(20);
    for (const key of keys) {
      expect(existsSync(assetPath(key))).toBe(true);
    }
    expect([...keys].some((key) => key.includes('sun-and-moon'))).toBe(false);
  });

  it('keeps the approved leopard vest headline and pearl landscape scrim', () => {
    const vest = document?.productTiles.find(
      (tile) => tile.id === 'tile-leopard-puffer-vest',
    );
    const pearl = document?.heroBanners.find(
      (banner) => banner.id === 'shop-home-pearl-set',
    );
    expect(vest?.headline).toBe('Leopard, zipped up warm');
    expect(pearl?.scrimLandscape).toBe('light');
    expect(pearl?.titleOffsetLandscape).toBe(28);
  });

  it("hides the Valentine's collection tile until Jan 11 America/Detroit", () => {
    const tile = document?.collectionTiles.find(
      (item) => item.collectionHandle === 'valentines-day-gifts',
    );
    expect(tile).toBeDefined();
    expect(isDateInWindow(new Date('2027-01-10T17:00:00Z'), tile!.start, tile!.end)).toBe(
      false,
    );
    expect(isDateInWindow(new Date('2027-01-11T17:00:00Z'), tile!.start, tile!.end)).toBe(
      true,
    );
  });
});
