export type SeasonalCampaign = {
  title: string;
  collectionHandle: string;
  liveCollectionHandle?: string;
  start: string;
  end: string;
  audience?: 'all' | 'signed-in' | 'signed-out';
  heroTitle?: string;
  heroImageUrl?: string;
  imageKey?: string;
  imageKeyLandscape?: string;
  imageUrl?: string;
  imageUrlLandscape?: string;
  productHandle?: string;
  headline?: string;
  alt?: string;
  scrim?: 'dark' | 'light';
  scrimLandscape?: 'dark' | 'light';
  fallbackCollectionHandle?: string;
};

export type ResolvedSeasonalTab = SeasonalCampaign & {
  isActive: boolean;
};

const FALLBACK_TAB: ResolvedSeasonalTab = {
  title: 'Trending',
  collectionHandle: '',
  start: '',
  end: '',
  isActive: false,
};

export const SEASONAL_TIME_ZONE = 'America/Detroit';

export function toCalendarDate(value: Date, timeZone = SEASONAL_TIME_ZONE): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(value);
}

export function isDateInWindow(now: Date, start: string, end: string): boolean {
  if (!start || !end) {
    return false;
  }
  const today = toCalendarDate(now);
  return today >= start && today <= end;
}

export function resolveSeasonalTab(
  now: Date,
  campaigns: SeasonalCampaign[],
): ResolvedSeasonalTab {
  const active = campaigns.find((campaign) =>
    isDateInWindow(now, campaign.start, campaign.end),
  );

  if (!active) {
    return FALLBACK_TAB;
  }

  return { ...active, isActive: true };
}
