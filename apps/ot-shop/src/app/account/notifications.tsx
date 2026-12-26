import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';
import { isFreeAppleTeam } from '@/config/env';
import {
  DEFAULT_PUSH_PREFERENCES,
  loadPushPreferences,
  registerPushToken,
  savePushPreferences,
  type PushPreferences,
} from '@/notifications/push';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';

export default function NotificationSettingsScreen() {
  const theme = useTheme();
  const [prefs, setPrefs] = useState<PushPreferences>(DEFAULT_PUSH_PREFERENCES);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    void loadPushPreferences().then(setPrefs);
  }, []);

  const toggle = (key: keyof PushPreferences) => {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    void savePushPreferences(next);
  };

  return (
    <View
      style={[styles.screen, { backgroundColor: theme.background }]}
      testID="notification-settings"
    >
      <Text variant="title">Notification settings</Text>
      <Toggle
        label="Order updates"
        value={prefs.orderUpdates}
        onPress={() => toggle('orderUpdates')}
      />
      <Toggle
        label="Drops and early access"
        value={prefs.drops}
        onPress={() => toggle('drops')}
      />
      <Toggle
        label="Seasonal notes"
        value={prefs.seasonal}
        onPress={() => toggle('seasonal')}
      />
      {isFreeAppleTeam() ? (
        <Text variant="bodySmall" tone="muted">
          This free Apple team build cannot receive remote notifications. Checkout and
          browsing still work.
        </Text>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Allow notifications"
          onPress={() => {
            void registerPushToken().then((token) => {
              setNotice(
                token
                  ? 'Notifications are on for this device.'
                  : 'Notifications stay off until permission and an Expo project ID are available.',
              );
            });
          }}
          style={styles.row}
        >
          <Text variant="body" tone="copper">
            Allow notifications
          </Text>
        </Pressable>
      )}
      {notice ? (
        <Text variant="bodySmall" tone="muted">
          {notice}
        </Text>
      ) : null}
    </View>
  );
}

function Toggle({
  label,
  value,
  onPress,
}: {
  label: string;
  value: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      onPress={onPress}
      style={styles.row}
    >
      <Text variant="body">
        {label}: {value ? 'On' : 'Off'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: spacing.lg, gap: spacing.md },
  row: { minHeight: 48, justifyContent: 'center' },
});
