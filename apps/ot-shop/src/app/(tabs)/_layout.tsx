import { Tabs, usePathname, useRouter } from 'expo-router';
import { View, useWindowDimensions } from 'react-native';

import { useBag } from '@/bag/BagProvider';
import { TabBar, type TabBarItem } from '@/components/TabBar';
import { useRemoteConfig } from '@/remoteConfig/RemoteConfigProvider';
import { useTheme } from '@/theme/ThemeProvider';

function useTabItems(): TabBarItem[] {
  const router = useRouter();
  const pathname = usePathname();
  const seasonal = useRemoteConfig().seasonalTab;
  const bag = useBag();

  const destinations = [
    { name: 'index', href: '/', label: 'Shop' },
    { name: 'seasonal', href: '/seasonal', label: seasonal.title },
    { name: 'wishlist', href: '/wishlist', label: 'Wishlist' },
    { name: 'bag', href: '/bag', label: 'Bag' },
    { name: 'account', href: '/account', label: 'Account' },
  ] as const;

  return destinations.map((destination) => ({
    key: destination.name,
    label: destination.label,
    focused:
      destination.href === '/'
        ? pathname === '/' || pathname === '/index'
        : pathname.startsWith(destination.href),
    badge: destination.name === 'bag' ? bag.itemCount : undefined,
    onPress: () => {
      router.navigate(destination.href);
    },
  }));
}

function BrandTabBar({
  state,
}: {
  state: { index: number; routes: { key: string; name: string }[] };
}) {
  const router = useRouter();
  const seasonal = useRemoteConfig().seasonalTab;
  const bag = useBag();

  return (
    <TabBar
      placement="bottom"
      items={state.routes.map((route, index) => {
        const focused = state.index === index;
        const label =
          route.name === 'index'
            ? 'Shop'
            : route.name === 'seasonal'
              ? seasonal.title
              : route.name === 'wishlist'
                ? 'Wishlist'
                : route.name === 'bag'
                  ? 'Bag'
                  : 'Account';
        const href =
          route.name === 'index'
            ? '/'
            : (`/${route.name}` as '/seasonal' | '/wishlist' | '/bag' | '/account');

        return {
          key: route.key,
          label,
          focused,
          badge: route.name === 'bag' ? bag.itemCount : undefined,
          onPress: () => {
            router.navigate(href);
          },
        };
      })}
    />
  );
}

export default function TabLayout() {
  const seasonal = useRemoteConfig().seasonalTab;
  const { width } = useWindowDimensions();
  const wide = width >= 768;
  const items = useTabItems();
  const theme = useTheme();

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      {wide ? <TabBar placement="top" items={items} /> : null}
      <Tabs
        tabBar={wide ? () => null : ({ state }) => <BrandTabBar state={state} />}
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: theme.accent,
          tabBarInactiveTintColor: theme.textMuted,
        }}
      >
        <Tabs.Screen name="index" options={{ title: 'Shop' }} />
        <Tabs.Screen name="seasonal" options={{ title: seasonal.title }} />
        <Tabs.Screen name="wishlist" options={{ title: 'Wishlist' }} />
        <Tabs.Screen name="bag" options={{ title: 'Bag' }} />
        <Tabs.Screen name="account" options={{ title: 'Account' }} />
      </Tabs>
    </View>
  );
}
