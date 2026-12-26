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
import { getLinkingURL } from 'expo-linking';
import { Stack, usePathname, useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { Linking, useColorScheme } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AuthProvider } from '@/auth/AuthProvider';
import { handleAuthCallback, isAuthCallbackUrl } from '@/auth/callbackReturn';
import { BagProvider } from '@/bag/BagProvider';
import { readHeroUrl } from '@/catalog/heroCache';
import { CheckoutProvider } from '@/checkout/CheckoutProvider';
import { InAppMessageSheet } from '@/components/InAppMessageSheet';
import { StackHeaderBack } from '@/components/StackHeaderBack';
import { env } from '@/config/env';
import { warnIfStorefrontTokenMissing } from '@/config/storefrontToken';
import { shouldSuppressWelcome } from '@/e2e/mode';
import {
  bufferEarlyLink,
  markDeepLinkHandled,
  nextDeepLinkHref,
  replayEarlyLinks,
} from '@/linking/earlyLinks';
import {
  clearCapturedLaunchUrl,
  hasPendingShopperLink,
  readCapturedCallbackUrl,
  readCapturedLaunchUrl,
} from '@/linking/pendingLink';
import {
  noteLaunchUrl,
  sessionOpenedFromLink,
  shouldHideWelcome,
} from '@/linking/launchSession';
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
  noteLaunchUrl(url);
  bufferEarlyLink(url);
});
void Linking.getInitialURL().then((url) => {
  noteLaunchUrl(url);
  bufferEarlyLink(url);
});
try {
  const linkingUrl = getLinkingURL();
  noteLaunchUrl(linkingUrl);
  bufferEarlyLink(linkingUrl);
} catch {
  // The native linking module is unavailable in unit tests.
}
const capturedLaunchUrl = readCapturedLaunchUrl();
noteLaunchUrl(capturedLaunchUrl);
bufferEarlyLink(capturedLaunchUrl);
const capturedCallbackUrl = readCapturedCallbackUrl();
if (capturedCallbackUrl) {
  noteLaunchUrl(capturedCallbackUrl);
  handleAuthCallback(capturedCallbackUrl, () => {
    WebBrowser.maybeCompleteAuthSession();
  });
}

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
  const [openedFromLink, setOpenedFromLink] = useState(sessionOpenedFromLink);
  const handledLinks = useRef(new Set<string>());

  useEffect(() => {
    let cancelled = false;
    void Linking.getInitialURL()
      .then((url) => {
        noteLaunchUrl(url);
        if (!cancelled && sessionOpenedFromLink()) {
          setOpenedFromLink(true);
        }
      })
      .catch(() => undefined)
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
    let cancelled = false;

    const settle = (url: string | null | undefined) => {
      if (markDeepLinkHandled(url, pathname, handledLinks.current)) {
        clearCapturedLaunchUrl();
      }
    };

    const openUrl = (url: string | null | undefined) => {
      noteLaunchUrl(url);
      if (sessionOpenedFromLink()) {
        setOpenedFromLink(true);
      }
      if (isAuthCallbackUrl(url)) {
        handleAuthCallback(url, () => {
          WebBrowser.maybeCompleteAuthSession();
        });
        if (pathname !== '/account') {
          router.replace('/account');
        }
        return;
      }
      settle(url);
      const href = nextDeepLinkHref(url, pathname, handledLinks.current);
      if (!href) {
        return;
      }
      try {
        router.push(href as '/');
      } catch {
        // The navigator may not be ready yet. The poll retries until the route changes.
      }
    };

    const recoverLaunchUrl = () => {
      if (__DEV__) {
        try {
          console.log('[ot-shop] getLinkingURL', getLinkingURL());
        } catch {
          console.log('[ot-shop] getLinkingURL unavailable');
        }
      }
      openUrl(readCapturedCallbackUrl());
      openUrl(readCapturedLaunchUrl());
      void Linking.getInitialURL()
        .then((url) => {
          if (!cancelled) {
            openUrl(url);
            openUrl(readCapturedCallbackUrl());
            openUrl(readCapturedLaunchUrl());
          }
        })
        .catch(() => undefined);
      try {
        openUrl(getLinkingURL());
      } catch {
        // The native linking module is unavailable in unit tests.
      }
    };

    const timer = setTimeout(() => {
      replayEarlyLinks((url) => openUrl(url));
      recoverLaunchUrl();
    }, 0);
    const poll = setInterval(recoverLaunchUrl, 250);
    const stop = setTimeout(() => {
      clearInterval(poll);
    }, 5000);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      clearInterval(poll);
      clearTimeout(stop);
    };
  }, [pathname, router]);

  const message = shouldHideWelcome({
    launchChecked,
    openedFromLink: openedFromLink || sessionOpenedFromLink() || hasPendingShopperLink(),
    suppressWelcome: shouldSuppressWelcome(),
  })
    ? null
    : remote.message;

  return (
    <>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: theme.background },
          headerTintColor: theme.text,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: theme.background },
          headerBackTitle: '',
          headerBackButtonDisplayMode: 'minimal',
          headerLeft: () => <StackHeaderBack />,
          gestureEnabled: true,
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Shop' }} />
        <Stack.Screen
          name="product/[handle]"
          options={{ title: '', headerShown: false }}
        />
        <Stack.Screen name="collection/[handle]" options={{ title: '' }} />
        <Stack.Screen name="search" options={{ title: 'Search' }} />
        <Stack.Screen name="barcode" options={{ title: 'Barcode' }} />
        <Stack.Screen name="account/profile" options={{ title: 'Profile' }} />
        <Stack.Screen name="account/addresses" options={{ title: 'Addresses' }} />
        <Stack.Screen name="account/orders" options={{ title: 'Orders' }} />
        <Stack.Screen name="account/order/[id]" options={{ title: 'Order' }} />
        <Stack.Screen name="account/notifications" options={{ title: 'Notifications' }} />
        <Stack.Screen name="account/delete" options={{ title: 'Delete account' }} />
        <Stack.Screen
          name="callback"
          options={{ title: 'Account', headerShown: false }}
        />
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
