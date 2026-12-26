export type PushPreferences = {
  orderUpdates: boolean;
  drops: boolean;
  seasonal: boolean;
};

export const DEFAULT_PUSH_PREFERENCES: PushPreferences = {
  orderUpdates: true,
  drops: true,
  seasonal: true,
};

export async function ensureAndroidChannel(): Promise<void> {}

export async function loadPushPreferences(): Promise<PushPreferences> {
  return DEFAULT_PUSH_PREFERENCES;
}

export async function savePushPreferences(_prefs: PushPreferences): Promise<void> {}

export async function requestPushPermission(): Promise<boolean> {
  return false;
}

export async function registerPushToken(): Promise<string | null> {
  return null;
}

export function routeFromNotificationData(
  _data: Record<string, unknown> | undefined,
): string | null {
  return null;
}
