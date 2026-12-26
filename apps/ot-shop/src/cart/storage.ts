import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { reportQuietly } from '@/monitoring/report';

const CART_ID_KEY = 'ot-shop.cart-id';

async function readFallback(): Promise<string | null> {
  return (await AsyncStorage.getItem(CART_ID_KEY)) || null;
}

export async function loadCartId(): Promise<string | null> {
  try {
    if (Platform.OS === 'web') {
      return readFallback();
    }
    const secure = await SecureStore.getItemAsync(CART_ID_KEY);
    return secure || (await readFallback());
  } catch (error) {
    reportQuietly(error, 'cart-id-load');
    try {
      return await readFallback();
    } catch {
      return null;
    }
  }
}

export async function saveCartId(cartId: string): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      await AsyncStorage.setItem(CART_ID_KEY, cartId);
      return;
    }
    await SecureStore.setItemAsync(CART_ID_KEY, cartId);
  } catch (error) {
    reportQuietly(error, 'cart-id-save');
    try {
      await AsyncStorage.setItem(CART_ID_KEY, cartId);
    } catch (fallbackError) {
      reportQuietly(fallbackError, 'cart-id-save-fallback');
    }
  }
}

export async function clearCartId(): Promise<void> {
  try {
    if (Platform.OS !== 'web') {
      await SecureStore.deleteItemAsync(CART_ID_KEY);
    }
  } catch (error) {
    reportQuietly(error, 'cart-id-clear');
  }
  try {
    await AsyncStorage.removeItem(CART_ID_KEY);
  } catch (error) {
    reportQuietly(error, 'cart-id-clear-fallback');
  }
}
