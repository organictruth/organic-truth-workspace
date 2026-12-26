import { env, isRemoteConfigSource } from '@/config/env';
import { REMOTE_CONFIG_METAOBJECT_QUERY } from '@/storefront/documents';
import { storefrontFetch } from '@/storefront/liveClient';
import bundled from '@/remoteConfig/bundled.json';
import { parseRemoteConfig, parseRemoteConfigJson } from '@/remoteConfig/parse';
import type { RemoteConfigDocument, RemoteConfigSnapshot } from '@/remoteConfig/types';
import { isDateInWindow, resolveSeasonalTab } from '@/seasonal/resolveSeasonalTab';

export const REMOTE_CONFIG_CACHE_KEY = 'ot-shop.remote-config.v1';
export const REMOTE_CONFIG_TTL_MS = 15 * 60 * 1000;

export type RemoteConfigCache = {
  read: () => Promise<string | null>;
  write: (value: string) => Promise<void>;
};

export type RemoteConfigLoaderDeps = {
  now?: () => number;
  fetchJson?: (url: string) => Promise<unknown>;
  fetchMetaobject?: () => Promise<unknown>;
  cache?: RemoteConfigCache;
  source?: string;
};

type CacheEnvelope = {
  savedAt: number;
  document: RemoteConfigDocument;
};

function bundledDocument(): RemoteConfigDocument {
  const parsed = parseRemoteConfig(bundled);
  if (!parsed) {
    throw new Error('Bundled remote config is invalid');
  }
  return parsed;
}

async function defaultFetchJson(url: string): Promise<unknown> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Remote config URL failed (${response.status})`);
  }
  return response.json() as Promise<unknown>;
}

async function defaultFetchMetaobject(): Promise<unknown> {
  const data = await storefrontFetch<{
    metaobject: { fields: { key: string; value: string | null }[] } | null;
  }>(REMOTE_CONFIG_METAOBJECT_QUERY, {
    handle: {
      handle: env.remoteConfigMetaobjectHandle,
      type: env.remoteConfigMetaobjectType,
    },
  });

  const fields = data.metaobject?.fields ?? [];
  const payload = fields.find((field) => field.key === 'payload')?.value?.trim();
  if (payload) {
    return JSON.parse(payload) as unknown;
  }
  return mergeLiveRemoteConfig(fields, bundledDocument(), new Date());
}

function fieldValue(
  fields: { key: string; value: string | null }[],
  key: string,
): string {
  return fields.find((field) => field.key === key)?.value?.trim() ?? '';
}

export function mergeLiveRemoteConfig(
  fields: { key: string; value: string | null }[],
  bundled: RemoteConfigDocument,
  now: Date,
): RemoteConfigDocument {
  const start = fieldValue(fields, 'start');
  const end = fieldValue(fields, 'end');
  if (!start || !end || !isDateInWindow(now, start, end)) {
    return bundled;
  }

  const bundledActive = resolveSeasonalTab(now, bundled.seasonalTabs);
  const title = fieldValue(fields, 'title') || bundledActive.title;
  const collectionHandle =
    fieldValue(fields, 'collection_handle') ||
    bundledActive.liveCollectionHandle ||
    bundledActive.collectionHandle;
  const hero =
    fieldValue(fields, 'headline') ||
    fieldValue(fields, 'hero') ||
    bundledActive.heroTitle ||
    '';
  const audience = fieldValue(fields, 'audience') || bundledActive.audience || 'all';
  const imageUrl = fieldValue(fields, 'image_url') || fieldValue(fields, 'imageUrl');
  const imageUrlLandscape =
    fieldValue(fields, 'image_url_landscape') || fieldValue(fields, 'imageUrlLandscape');
  const productHandle =
    fieldValue(fields, 'product_handle') || fieldValue(fields, 'productHandle');
  const alt = fieldValue(fields, 'alt');
  const scrimField = fieldValue(fields, 'scrim');
  const scrim =
    scrimField === 'light' ? 'light' : scrimField === 'dark' ? 'dark' : undefined;

  return {
    ...bundled,
    heroBanners: bundled.heroBanners.map((banner) =>
      isDateInWindow(now, banner.start, banner.end)
        ? {
            ...banner,
            title: hero || banner.title,
            headline: hero || banner.headline,
            imageUrl: imageUrl || banner.imageUrl,
            imageUrlLandscape: imageUrlLandscape || banner.imageUrlLandscape,
            productHandle: productHandle || banner.productHandle,
            alt: alt || banner.alt,
            scrim: scrim ?? banner.scrim ?? 'dark',
            ctaHref: productHandle ? `/product/${productHandle}` : banner.ctaHref,
          }
        : banner,
    ),
    seasonalTabs: bundled.seasonalTabs.map((tab) =>
      isDateInWindow(now, tab.start, tab.end)
        ? {
            ...tab,
            title,
            liveCollectionHandle: collectionHandle,
            audience:
              audience === 'signed-in' || audience === 'signed-out' ? audience : 'all',
            heroTitle: hero || tab.heroTitle,
            heroImageUrl: imageUrl || tab.heroImageUrl,
            imageUrl: imageUrl || tab.imageUrl,
            imageUrlLandscape: imageUrlLandscape || tab.imageUrlLandscape,
            productHandle: productHandle || tab.productHandle,
            headline: hero || tab.headline,
            alt: alt || tab.alt,
            scrim: scrim ?? tab.scrim ?? 'dark',
          }
        : tab,
    ),
  };
}

export function metaobjectFieldsToConfig(
  fields: { key: string; value: string | null }[],
  now = new Date(),
): unknown {
  return mergeLiveRemoteConfig(fields, bundledDocument(), now);
}

function readCacheEnvelope(raw: string | null, now: number): RemoteConfigDocument | null {
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as CacheEnvelope;
    if (!parsed?.document || typeof parsed.savedAt !== 'number') {
      return null;
    }
    if (now - parsed.savedAt > REMOTE_CONFIG_TTL_MS) {
      return parseRemoteConfig(parsed.document);
    }
    return parseRemoteConfig(parsed.document);
  } catch {
    return null;
  }
}

export async function loadRemoteConfig(
  deps: RemoteConfigLoaderDeps = {},
): Promise<RemoteConfigSnapshot> {
  const fallback = bundledDocument();
  const sourceValue = deps.source ?? env.remoteConfigSource;
  const source = isRemoteConfigSource(sourceValue) ? sourceValue : 'bundled';
  const now = deps.now ?? Date.now;

  if (source === 'bundled') {
    return { document: fallback, source: 'bundled' };
  }

  const cached = deps.cache ? readCacheEnvelope(await deps.cache.read(), now()) : null;

  try {
    let incoming: unknown;
    switch (source) {
      case 'url': {
        if (!env.remoteConfigUrl && !deps.fetchJson) {
          throw new Error('Remote config URL is not set');
        }
        incoming = await (deps.fetchJson ?? defaultFetchJson)(env.remoteConfigUrl);
        break;
      }
      case 'metaobject': {
        incoming = await (deps.fetchMetaobject ?? defaultFetchMetaobject)();
        break;
      }
      default: {
        const exhaustive: never = source;
        throw new Error(`Unsupported remote config source: ${exhaustive}`);
      }
    }

    const parsed =
      typeof incoming === 'string'
        ? parseRemoteConfigJson(incoming)
        : parseRemoteConfig(incoming);

    if (!parsed) {
      throw new Error('Remote config payload failed validation');
    }

    if (deps.cache) {
      const envelope: CacheEnvelope = { savedAt: now(), document: parsed };
      await deps.cache.write(JSON.stringify(envelope));
    }

    return { document: parsed, source };
  } catch {
    if (cached) {
      return { document: cached, source: 'cache' };
    }
    return { document: fallback, source: 'fallback' };
  }
}
