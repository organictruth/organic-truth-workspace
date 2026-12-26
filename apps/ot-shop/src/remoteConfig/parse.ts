import type {
  ExperimentFlags,
  HeroBannerConfig,
  InAppMessageConfig,
  MessageAudience,
  PerkBannerConfig,
  RemoteConfigDocument,
  SeasonalTabConfig,
  EditorialTileConfig,
} from '@/remoteConfig/types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function asAudience(value: unknown): MessageAudience | null {
  if (value === 'all' || value === 'signed-in' || value === 'signed-out') {
    return value;
  }
  return null;
}

function asHeroKind(value: unknown): HeroBannerConfig['kind'] {
  if (value === 'early-access' || value === 'preview' || value === 'editorial') {
    return value;
  }
  return 'editorial';
}

function asScrim(value: unknown): HeroBannerConfig['scrim'] {
  return value === 'light' ? 'light' : value === 'dark' ? 'dark' : undefined;
}

function asOffset(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

function firstString(record: Record<string, unknown>, keys: string[]): string {
  for (const key of keys) {
    const value = asString(record[key]);
    if (value) {
      return value;
    }
  }
  return '';
}

function parseHero(value: unknown): HeroBannerConfig | null {
  if (!isRecord(value)) {
    return null;
  }
  const id = asString(value.id);
  const headline = firstString(value, ['headline']);
  const title = headline || asString(value.title);
  if (!id || !title) {
    return null;
  }
  const productHandle = firstString(value, ['productHandle', 'product_handle']);
  const ctaHref =
    asString(value.ctaHref) || (productHandle ? `/product/${productHandle}` : '/');
  return {
    id,
    kind: asHeroKind(value.kind),
    eyebrow: asString(value.eyebrow),
    title,
    subtitle: asString(value.subtitle),
    ctaLabel: asString(value.ctaLabel, 'Shop'),
    ctaHref,
    imageKey: asString(value.imageKey, 'hero-example'),
    imageKeyLandscape:
      firstString(value, ['imageKeyLandscape', 'image_key_landscape']) || undefined,
    imageUrl: firstString(value, ['imageUrl', 'image_url']) || undefined,
    imageUrlLandscape:
      firstString(value, ['imageUrlLandscape', 'image_url_landscape']) || undefined,
    productHandle: productHandle || undefined,
    headline: headline || undefined,
    alt: firstString(value, ['alt']) || undefined,
    scrim: asScrim(value.scrim) ?? 'dark',
    scrimLandscape: asScrim(value.scrimLandscape ?? value.scrim_landscape),
    titleOffset: asOffset(value.titleOffset ?? value.title_offset),
    titleOffsetLandscape: asOffset(
      value.titleOffsetLandscape ?? value.title_offset_landscape,
    ),
    start: asString(value.start),
    end: asString(value.end),
  };
}

function parseTile(value: unknown): EditorialTileConfig | null {
  if (!isRecord(value)) {
    return null;
  }
  const id = asString(value.id);
  const headline = firstString(value, ['headline']);
  const imageKey = asString(value.imageKey);
  if (!id || !headline || !imageKey) {
    return null;
  }
  return {
    id,
    collectionHandle:
      firstString(value, ['collectionHandle', 'collection_handle']) || undefined,
    productHandle: firstString(value, ['productHandle', 'product_handle']) || undefined,
    headline,
    alt: firstString(value, ['alt']) || headline,
    imageKey,
    imageKeyLandscape:
      firstString(value, ['imageKeyLandscape', 'image_key_landscape']) || undefined,
    scrim: asScrim(value.scrim) ?? 'dark',
    scrimLandscape: asScrim(value.scrimLandscape ?? value.scrim_landscape),
    start: asString(value.start),
    end: asString(value.end),
  };
}

function parsePerk(value: unknown): PerkBannerConfig | null {
  if (value == null) {
    return null;
  }
  if (!isRecord(value)) {
    return null;
  }
  const id = asString(value.id);
  const text = asString(value.text);
  if (!id || !text) {
    return null;
  }
  return {
    id,
    text,
    href: asString(value.href, '/'),
    start: asString(value.start),
    end: asString(value.end),
    audience: asAudience(value.audience) ?? undefined,
    requiredTag: asString(value.requiredTag) || undefined,
  };
}

function parseMessage(value: unknown): InAppMessageConfig | null {
  if (!isRecord(value)) {
    return null;
  }
  const audience = asAudience(value.audience);
  const id = asString(value.id);
  const title = asString(value.title);
  if (!audience || !id || !title) {
    return null;
  }
  return {
    id,
    title,
    body: asString(value.body),
    ctaLabel: asString(value.ctaLabel, 'Continue'),
    ctaHref: asString(value.ctaHref, '/'),
    start: asString(value.start),
    end: asString(value.end),
    audience,
  };
}

function parseSeason(value: unknown): SeasonalTabConfig | null {
  if (!isRecord(value)) {
    return null;
  }
  const title = asString(value.title);
  if (!title) {
    return null;
  }
  return {
    title,
    collectionHandle: asString(value.collectionHandle),
    liveCollectionHandle: asString(value.liveCollectionHandle) || undefined,
    start: asString(value.start),
    end: asString(value.end),
    audience: asAudience(value.audience) ?? undefined,
    heroTitle:
      firstString(value, ['headline', 'heroTitle']) ||
      asString(value.heroTitle) ||
      undefined,
    heroImageUrl:
      firstString(value, ['heroImageUrl', 'imageUrl', 'image_url']) || undefined,
    imageKey: firstString(value, ['imageKey', 'image_key']) || undefined,
    imageKeyLandscape:
      firstString(value, ['imageKeyLandscape', 'image_key_landscape']) || undefined,
    imageUrl: firstString(value, ['imageUrl', 'image_url']) || undefined,
    imageUrlLandscape:
      firstString(value, ['imageUrlLandscape', 'image_url_landscape']) || undefined,
    productHandle: firstString(value, ['productHandle', 'product_handle']) || undefined,
    headline: firstString(value, ['headline']) || undefined,
    alt: firstString(value, ['alt']) || undefined,
    scrim: asScrim(value.scrim) ?? 'dark',
    scrimLandscape: asScrim(value.scrimLandscape ?? value.scrim_landscape),
  };
}

function parseExperiments(value: unknown): ExperimentFlags {
  const shopHero =
    isRecord(value) && value.shopHero === 'compact' ? 'compact' : 'editorial';
  return { shopHero };
}

export function parseRemoteConfig(value: unknown): RemoteConfigDocument | null {
  if (!isRecord(value)) {
    return null;
  }

  const heroBanners = Array.isArray(value.heroBanners)
    ? value.heroBanners
        .map(parseHero)
        .filter((item): item is HeroBannerConfig => item !== null)
    : [];
  const inAppMessages = Array.isArray(value.inAppMessages)
    ? value.inAppMessages
        .map(parseMessage)
        .filter((item): item is InAppMessageConfig => item !== null)
    : [];
  const perkBanners = Array.isArray(value.perkBanners)
    ? value.perkBanners
        .map(parsePerk)
        .filter((item): item is PerkBannerConfig => item !== null)
    : [];
  const singlePerk = parsePerk(value.perkBanner);
  const seasonalTabs = Array.isArray(value.seasonalTabs)
    ? value.seasonalTabs
        .map(parseSeason)
        .filter((item): item is SeasonalTabConfig => item !== null)
    : [];
  const collectionTiles = Array.isArray(value.collectionTiles)
    ? value.collectionTiles
        .map(parseTile)
        .filter((item): item is EditorialTileConfig => item !== null)
    : [];
  const productTiles = Array.isArray(value.productTiles)
    ? value.productTiles
        .map(parseTile)
        .filter((item): item is EditorialTileConfig => item !== null)
    : [];

  if (heroBanners.length === 0 && seasonalTabs.length === 0) {
    return null;
  }

  return {
    version: typeof value.version === 'number' ? value.version : 1,
    heroBanners,
    collectionTiles,
    productTiles,
    perkBanner: singlePerk ?? perkBanners[0] ?? null,
    perkBanners: perkBanners.length > 0 ? perkBanners : singlePerk ? [singlePerk] : [],
    inAppMessages,
    seasonalTabs,
    experiments: parseExperiments(value.experiments),
  };
}

export function parseRemoteConfigJson(raw: string): RemoteConfigDocument | null {
  try {
    return parseRemoteConfig(JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}
