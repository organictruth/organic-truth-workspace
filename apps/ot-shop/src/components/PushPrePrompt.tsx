import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { isFreeAppleTeam } from '@/config/env';
import { shouldSuppressPushPrompt } from '@/e2e/mode';
import { bottomSafePadding } from '@/layout/safeArea';
import { registerPushToken } from '@/notifications/push';
import { useTheme } from '@/theme/ThemeProvider';
import { useReduceMotion } from '@/theme/useReduceMotion';
import { spacing } from '@/theme/tokens';

const PROMPT_KEY = 'ot-shop.push-prompt-seen';

export function PushPrePrompt({ visible }: { visible: boolean }) {
  const theme = useTheme();
  const reduceMotion = useReduceMotion();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!visible) {
      return;
    }
    void AsyncStorage.getItem(PROMPT_KEY).then((seen) => {
      if (!seen) {
        setOpen(true);
      }
    });
  }, [visible]);

  if (!open || isFreeAppleTeam() || shouldSuppressPushPrompt()) {
    return null;
  }

  return (
    <Modal transparent animationType={reduceMotion ? 'none' : 'fade'} visible={open}>
      <View
        style={[
          styles.backdrop,
          { paddingBottom: bottomSafePadding(insets.bottom, spacing.lg) },
        ]}
        testID="push-pre-prompt"
        accessibilityLabel="Notification prompt"
        collapsable={false}
      >
        <View
          style={[styles.card, { backgroundColor: theme.surface }]}
          accessibilityViewIsModal
        >
          <Text variant="title">Stay close to the shop</Text>
          <Text variant="body" tone="muted">
            Get order updates, early-access drops, and seasonal notes. You can change this
            later in Account.
          </Text>
          <Button
            label="Allow notifications"
            onPress={() => {
              void AsyncStorage.setItem(PROMPT_KEY, '1');
              void registerPushToken();
              setOpen(false);
            }}
          />
          <Button
            label="Not now"
            variant="secondary"
            testID="push-prompt-dismiss"
            onPress={() => {
              void AsyncStorage.setItem(PROMPT_KEY, '1');
              setOpen(false);
            }}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(41, 37, 31, 0.35)',
    padding: spacing.lg,
  },
  card: { padding: spacing.lg, gap: spacing.md },
});
