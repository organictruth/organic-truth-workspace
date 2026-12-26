import { env, isRemoteConfigSource } from '@/config/env';
import { REMOTE_CONFIG_METAOBJECT_QUERY } from '@/storefront/documents';
import { storefrontFetch } from '@/storefront/liveClient';
import bundled from '@/remoteConfig/bundled.json';
import { parseRemoteConfig, parseRemoteConfigJson } from '@/remoteConfig/parse';
import type { RemoteConfigDocument, RemoteConfigSnapshot } from '@/remoteConfig/types';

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
  if (!env.storefrontToken) {
    throw new Error('Storefront token required for metaobject remote config');
  }

  const data = await storefrontFetch<{
    metaobject: { fields: { key: string; value: string | null }[] } | null;
  }>(REMOTE_CONFIG_METAOBJECT_QUERY, {
    handle: {
      handle: env.remoteConfigMetaobjectHandle,
      type: env.remoteConfigMetaobjectType,
    },
  });

  const payload = data.metaobject?.fields.find((field) => field.key === 'payload')?.value;
  if (!payload) {
    throw new Error('Remote config metaobject is missing payload');
  }
  return JSON.parse(payload) as unknown;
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
