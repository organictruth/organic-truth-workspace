import { isDateInWindow } from '@/seasonal/resolveSeasonalTab';
import type {
  HeroBannerConfig,
  InAppMessageConfig,
  MessageAudience,
  PerkBannerConfig,
} from '@/remoteConfig/types';

export function matchesAudience(audience: MessageAudience, signedIn: boolean): boolean {
  switch (audience) {
    case 'all':
      return true;
    case 'signed-in':
      return signedIn;
    case 'signed-out':
      return !signedIn;
    default: {
      const exhaustive: never = audience;
      return exhaustive;
    }
  }
}

export function filterHeroBanners(
  banners: HeroBannerConfig[],
  now: Date,
): HeroBannerConfig[] {
  return banners.filter((banner) => isDateInWindow(now, banner.start, banner.end));
}

export function filterPerkBanner(
  banner: PerkBannerConfig | null,
  now: Date,
): PerkBannerConfig | null {
  if (!banner) {
    return null;
  }
  if (!banner.start && !banner.end) {
    return banner;
  }
  return isDateInWindow(now, banner.start, banner.end) ? banner : null;
}

export function filterPerkBanners(
  banners: PerkBannerConfig[],
  now: Date,
  signedIn = false,
  tags: string[] = [],
): PerkBannerConfig[] {
  return banners.filter((banner) => {
    if (filterPerkBanner(banner, now) === null) {
      return false;
    }
    if (banner.audience && !matchesAudience(banner.audience, signedIn)) {
      return false;
    }
    if (banner.requiredTag && !tags.includes(banner.requiredTag)) {
      return false;
    }
    return true;
  });
}

export function canSeeEarlyAccess(
  tags: string[],
  requiredTag = 'app-early-access',
): boolean {
  return tags.includes(requiredTag);
}

export function filterInAppMessages(
  messages: InAppMessageConfig[],
  now: Date,
  signedIn: boolean,
): InAppMessageConfig[] {
  return messages.filter(
    (message) =>
      isDateInWindow(now, message.start, message.end) &&
      matchesAudience(message.audience, signedIn),
  );
}
