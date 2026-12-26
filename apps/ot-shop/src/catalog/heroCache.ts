import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'ot-shop.hero-url.v1';

export async function readHeroUrl(): Promise<string | null> {
  try {
    return (await AsyncStorage.getItem(KEY)) || null;
  } catch {
    return null;
  }
}

export async function writeHeroUrl(url: string): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, url);
  } catch {
    // The hero can still load from the network.
  }
}
