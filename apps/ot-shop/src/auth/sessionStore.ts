import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export type StoredCustomerSession = {
  accessToken: string;
  refreshToken: string | null;
  idToken: string;
  expiresAt: number;
  customerId: string;
  email: string;
};

const SESSION_KEY = 'ot-shop.customer-session';

async function readRaw(): Promise<string | null> {
  if (Platform.OS === 'web') {
    return AsyncStorage.getItem(SESSION_KEY);
  }
  return SecureStore.getItemAsync(SESSION_KEY);
}

async function writeRaw(value: string): Promise<void> {
  if (Platform.OS === 'web') {
    await AsyncStorage.setItem(SESSION_KEY, value);
    return;
  }
  await SecureStore.setItemAsync(SESSION_KEY, value);
}

async function clearRaw(): Promise<void> {
  if (Platform.OS === 'web') {
    await AsyncStorage.removeItem(SESSION_KEY);
    return;
  }
  await SecureStore.deleteItemAsync(SESSION_KEY);
}

export async function loadCustomerSession(): Promise<StoredCustomerSession | null> {
  try {
    const raw = await readRaw();
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as StoredCustomerSession;
  } catch {
    return null;
  }
}

export async function saveCustomerSession(session: StoredCustomerSession): Promise<void> {
  await writeRaw(JSON.stringify(session));
}

export async function clearCustomerSession(): Promise<void> {
  await clearRaw();
}

export function sessionIsExpired(
  session: StoredCustomerSession,
  now = Date.now(),
  skewMs = 60_000,
): boolean {
  return session.expiresAt - skewMs <= now;
}
