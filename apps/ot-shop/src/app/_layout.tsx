import {
  Cormorant_400Regular,
  Cormorant_500Medium,
  Cormorant_600SemiBold,
} from '@expo-google-fonts/cormorant';
import {
  InstrumentSans_400Regular,
  InstrumentSans_500Medium,
  InstrumentSans_600SemiBold,
} from '@expo-google-fonts/instrument-sans';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { BagProvider } from '@/bag/BagProvider';
import { InAppMessageSheet } from '@/components/InAppMessageSheet';
import {
  RemoteConfigProvider,
  useRemoteConfig,
} from '@/remoteConfig/RemoteConfigProvider';
import { colors } from '@/theme/tokens';
import { WishlistProvider } from '@/wishlist/WishlistProvider';

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const remote = useRemoteConfig();

  return (
    <>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.ivory },
          headerTintColor: colors.espresso,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.ivory },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="product/[handle]" options={{ title: 'Product' }} />
        <Stack.Screen name="collection/[handle]" options={{ title: '' }} />
        <Stack.Screen name="search" options={{ title: 'Search' }} />
      </Stack>
      <InAppMessageSheet message={remote.message} onDismiss={remote.dismissMessage} />
    </>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Cormorant_400Regular,
    Cormorant_500Medium,
    Cormorant_600SemiBold,
    InstrumentSans_400Regular,
    InstrumentSans_500Medium,
    InstrumentSans_600SemiBold,
  });

  useEffect(() => {
    if (loaded || error) {
      void SplashScreen.hideAsync();
    }
  }, [error, loaded]);

  if (!loaded && !error) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.ivory }}>
      <BagProvider>
        <WishlistProvider>
          <RemoteConfigProvider>
            <StatusBar style="dark" />
            <RootNavigator />
          </RemoteConfigProvider>
        </WishlistProvider>
      </BagProvider>
    </GestureHandlerRootView>
  );
}
