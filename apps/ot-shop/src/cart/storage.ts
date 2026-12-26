import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const CART_ID_KEY = 'ot-shop.cart-id';

export async function loadCartId(): Promise<string | null> {
  try {
    if (Platform.OS === 'web') {
      return (await AsyncStorage.getItem(CART_ID_KEY)) || null;
    }
    return (await SecureStore.getItemAsync(CART_ID_KEY)) || null;
  } catch {
    return null;
  }
}

export async function saveCartId(cartId: string): Promise<void> {
  if (Platform.OS === 'web') {
    await AsyncStorage.setItem(CART_ID_KEY, cartId);
    return;
  }
  await SecureStore.setItemAsync(CART_ID_KEY, cartId);
}

export async function clearCartId(): Promise<void> {
  if (Platform.OS === 'web') {
    await AsyncStorage.removeItem(CART_ID_KEY);
    return;
  }
  await SecureStore.deleteItemAsync(CART_ID_KEY);
}
