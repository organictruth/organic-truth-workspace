import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import { customerAccountFetch, getValidCustomerSession } from '@/auth/customerAccountApi';
import { isFreeAppleTeam } from '@/config/env';

export const PUSH_TOKEN_METAFIELD_NAMESPACE = 'organic_truth';
export const PUSH_TOKEN_METAFIELD_KEY = 'push_token';
export const PUSH_TOKEN_METAFIELD_TYPE = 'single_line_text_field';
export const PUSH_PREFS_KEY = 'ot-shop.push-prefs';
export const PUSH_PROMPT_KEY = 'ot-shop.push-prompt-seen';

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

export async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') {
    return;
  }
  await Notifications.setNotificationChannelAsync('default', {
    name: 'Organic Truth',
    importance: AndroidImportance.DEFAULT,
  });
}

export async function loadPushPreferences(): Promise<PushPreferences> {
  const raw = await AsyncStorage.getItem(PUSH_PREFS_KEY);
  if (!raw) {
    return DEFAULT_PUSH_PREFERENCES;
  }
  try {
    return { ...DEFAULT_PUSH_PREFERENCES, ...(JSON.parse(raw) as PushPreferences) };
  } catch {
    return DEFAULT_PUSH_PREFERENCES;
  }
}

export async function savePushPreferences(prefs: PushPreferences): Promise<void> {
  await AsyncStorage.setItem(PUSH_PREFS_KEY, JSON.stringify(prefs));
}

export async function requestPushPermission(): Promise<boolean> {
  await ensureAndroidChannel();
  const current = await Notifications.getPermissionsAsync();
  const next =
    current.status === 'granted'
      ? current
      : await Notifications.requestPermissionsAsync();
  return next.status === 'granted';
}

export async function registerPushToken(): Promise<string | null> {
  if (isFreeAppleTeam()) {
    return null;
  }
  const granted = await requestPushPermission();
  if (!granted) {
    return null;
  }
  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  if (!projectId) {
    return null;
  }
  const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
  await AsyncStorage.setItem('ot-shop.push-token', token);
  const session = await getValidCustomerSession();
  if (session) {
    await customerAccountFetch(
      `mutation PushToken($metafields: [MetafieldsSetInput!]!) {
        metafieldsSet(metafields: $metafields) {
          userErrors { message }
        }
      }`,
      {
        metafields: [
          {
            ownerId: session.customerId,
            namespace: PUSH_TOKEN_METAFIELD_NAMESPACE,
            key: PUSH_TOKEN_METAFIELD_KEY,
            type: PUSH_TOKEN_METAFIELD_TYPE,
            value: token,
          },
        ],
      },
    ).catch(() => undefined);
  }
  return token;
}

export function routeFromNotificationData(
  data: Record<string, unknown> | undefined,
): string | null {
  if (!data) {
    return null;
  }
  if (data.screen === 'product' && typeof data.handle === 'string') {
    return `/product/${data.handle}`;
  }
  if (data.screen === 'collection' && typeof data.handle === 'string') {
    return `/collection/${data.handle}`;
  }
  if (data.screen === 'seasonal') {
    return '/seasonal';
  }
  return null;
}
