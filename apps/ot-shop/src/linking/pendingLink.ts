import OtPendingLink from '../../modules/ot-pending-link';

import { isAuthCallbackUrl } from '@/auth/callbackReturn';
import { isShopperDeepLink } from '@/linking/deepLink';

export function readCapturedLaunchUrl(): string | null {
  try {
    const url = OtPendingLink?.peekPendingUrl() ?? null;
    return isShopperDeepLink(url) ? url : null;
  } catch {
    return null;
  }
}

export function clearCapturedLaunchUrl(): void {
  try {
    OtPendingLink?.clearPendingUrl();
  } catch {
    // The native holder is absent in unit tests and on web.
  }
}

export function hasPendingShopperLink(): boolean {
  return isShopperDeepLink(readCapturedLaunchUrl());
}

export function readCapturedCallbackUrl(): string | null {
  try {
    const url = OtPendingLink?.peekCallbackUrl() ?? null;
    return isAuthCallbackUrl(url) ? url : null;
  } catch {
    return null;
  }
}
