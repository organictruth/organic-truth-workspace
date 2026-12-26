import * as Network from 'expo-network';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';

export function OfflineBanner() {
  const theme = useTheme();
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    let mounted = true;
    const refresh = () => {
      void Network.getNetworkStateAsync().then((state) => {
        if (mounted) {
          setOffline(state.isConnected === false || state.isInternetReachable === false);
        }
      });
    };
    refresh();
    const timer = setInterval(refresh, 15000);
    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, []);

  if (!offline) {
    return null;
  }

  return (
    <View
      accessibilityRole="alert"
      accessibilityLabel="You are offline. Showing the last saved shop."
      style={[styles.banner, { backgroundColor: theme.surface }]}
      testID="offline-banner"
    >
      <Text variant="bodySmall">You are offline. Showing the last saved shop.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
});
