import OtPendingLink from '../../modules/ot-pending-link';

let cached: string | null = null;

export function readCapturedLaunchUrl(): string | null {
  if (cached) {
    return cached;
  }

  try {
    const next = OtPendingLink?.consumePendingUrl() ?? null;
    if (next) {
      cached = next;
    }
  } catch {
    return cached;
  }

  return cached;
}

export function resetCapturedLaunchUrl(): void {
  cached = null;
}
