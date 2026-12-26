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
import { Image } from 'expo-image';
import { Stack, usePathname, useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Linking, useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AuthProvider } from '@/auth/AuthProvider';
import { BagProvider } from '@/bag/BagProvider';
import { readHeroUrl } from '@/catalog/heroCache';
import { CheckoutProvider } from '@/checkout/CheckoutProvider';
import { InAppMessageSheet } from '@/components/InAppMessageSheet';
import { env } from '@/config/env';
import { warnIfStorefrontTokenMissing } from '@/config/storefrontToken';
import { shouldSuppressWelcome } from '@/e2e/mode';
import { isShopperDeepLink } from '@/linking/deepLink';
import {
  bufferEarlyLink,
  replayEarlyLinks,
  routeFromDeepLink,
} from '@/linking/earlyLinks';
import { initSentry } from '@/monitoring/sentry';
import { PushNotificationBridge } from '@/notifications/PushNotificationBridge';
import {
  RemoteConfigProvider,
  useRemoteConfig,
} from '@/remoteConfig/RemoteConfigProvider';
import { ThemeProvider, useTheme } from '@/theme/ThemeProvider';
import { WishlistProvider } from '@/wishlist/WishlistProvider';

initSentry();
warnIfStorefrontTokenMissing(env.storefrontToken, __DEV__);

SplashScreen.preventAutoHideAsync();

Linking.addEventListener('url', ({ url }) => {
  bufferEarlyLink(url);
});
void Linking.getInitialURL().then((url) => {
  bufferEarlyLink(url);
});

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

function RootNavigator() {
  const remote = useRemoteConfig();
  const theme = useTheme();
  const scheme = useColorScheme();
  const router = useRouter();
  const pathname = usePathname();
  const [launchChecked, setLaunchChecked] = useState(false);
  const [deepLinkLaunch, setDeepLinkLaunch] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void Linking.getInitialURL()
      .then((url) => {
        if (!cancelled) {
          setDeepLinkLaunch(isShopperDeepLink(url));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setDeepLinkLaunch(false);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLaunchChecked(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      replayEarlyLinks((url) => {
        const href = routeFromDeepLink(url);
        if (!href) {
          return;
        }
        if (pathname === href || pathname.startsWith(`${href}/`)) {
          return;
        }
        router.push(href as '/');
      });
    }, 0);
    return () => clearTimeout(timer);
  }, [pathname, router]);

  const message =
    !launchChecked || deepLinkLaunch || shouldSuppressWelcome() ? null : remote.message;

  return (
    <>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: theme.background },
          headerTintColor: theme.text,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: theme.background },
          headerBackTitle: 'Back',
          headerBackButtonDisplayMode: 'default',
          gestureEnabled: true,
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Shop' }} />
        <Stack.Screen name="product/[handle]" options={{ title: 'Product' }} />
        <Stack.Screen name="collection/[handle]" options={{ title: 'Collection' }} />
        <Stack.Screen name="search" options={{ title: 'Search' }} />
        <Stack.Screen name="barcode" options={{ title: 'Barcode' }} />
        <Stack.Screen name="account/profile" options={{ title: 'Profile' }} />
        <Stack.Screen name="account/addresses" options={{ title: 'Addresses' }} />
        <Stack.Screen name="account/orders" options={{ title: 'Orders' }} />
        <Stack.Screen name="account/order/[id]" options={{ title: 'Order' }} />
        <Stack.Screen name="account/notifications" options={{ title: 'Notifications' }} />
        <Stack.Screen name="account/delete" options={{ title: 'Delete account' }} />
      </Stack>
      <InAppMessageSheet message={message} onDismiss={remote.dismissMessage} />
      <PushNotificationBridge />
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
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
    void readHeroUrl().then((url) => {
      if (url) {
        void Image.prefetch(url, 'memory-disk');
      }
    });
  }, []);

  useEffect(() => {
    if (loaded || error) {
      void SplashScreen.hideAsync();
    }
  }, [error, loaded]);

  if (!loaded && !error) {
    return null;
  }

  return (
    <ThemeProvider>
      <RootShell />
    </ThemeProvider>
  );
}

function RootShell() {
  const theme = useTheme();
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: theme.background }}>
      <AuthProvider>
        <CheckoutProvider>
          <BagProvider>
            <WishlistProvider>
              <RemoteConfigProvider>
                <RootNavigator />
              </RemoteConfigProvider>
            </WishlistProvider>
          </BagProvider>
        </CheckoutProvider>
      </AuthProvider>
    </GestureHandlerRootView>
  );
}
