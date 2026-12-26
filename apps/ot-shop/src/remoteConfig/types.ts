export type MessageAudience = 'all' | 'signed-in' | 'signed-out';

export type HeroKind = 'editorial' | 'early-access' | 'preview';

export type HeroScrimTone = 'dark' | 'light';

export type HeroBannerConfig = {
  id: string;
  kind: HeroKind;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  imageKey: string;
  imageUrl?: string;
  imageUrlLandscape?: string;
  productHandle?: string;
  headline?: string;
  alt?: string;
  scrim?: HeroScrimTone;
  start: string;
  end: string;
};

export type PerkBannerConfig = {
  id: string;
  text: string;
  href: string;
  start: string;
  end: string;
  audience?: MessageAudience;
  requiredTag?: string;
};

export type InAppMessageConfig = {
  id: string;
  title: string;
  body: string;
  ctaLabel: string;
  ctaHref: string;
  start: string;
  end: string;
  audience: MessageAudience;
};

export type SeasonalTabConfig = {
  title: string;
  collectionHandle: string;
  liveCollectionHandle?: string;
  start: string;
  end: string;
  audience?: MessageAudience;
  heroTitle?: string;
  heroImageUrl?: string;
  imageUrl?: string;
  imageUrlLandscape?: string;
  productHandle?: string;
  headline?: string;
  alt?: string;
  scrim?: HeroScrimTone;
};

export type ExperimentFlags = {
  shopHero: 'editorial' | 'compact';
};

export type RemoteConfigDocument = {
  version: number;
  heroBanners: HeroBannerConfig[];
  perkBanner: PerkBannerConfig | null;
  perkBanners: PerkBannerConfig[];
  inAppMessages: InAppMessageConfig[];
  seasonalTabs: SeasonalTabConfig[];
  experiments: ExperimentFlags;
};

export type RemoteConfigSnapshot = {
  document: RemoteConfigDocument;
  source: 'bundled' | 'url' | 'metaobject' | 'cache' | 'fallback';
};
