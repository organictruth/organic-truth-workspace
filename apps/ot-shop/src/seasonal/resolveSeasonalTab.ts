export type SeasonalCampaign = {
  title: string;
  collectionHandle: string;
  liveCollectionHandle?: string;
  start: string;
  end: string;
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

export function toCalendarDate(value: Date): string {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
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
