import { useRouter } from 'expo-router';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { bottomSafePadding } from '@/layout/safeArea';
import type { InAppMessageConfig } from '@/remoteConfig/types';
import { useReduceMotion } from '@/theme/useReduceMotion';
import { colors, radii, spacing } from '@/theme/tokens';

type Props = {
  message: InAppMessageConfig | null;
  onDismiss: (id: string) => void;
};

export function InAppMessageSheet({ message, onDismiss }: Props) {
  const router = useRouter();
  const reduceMotion = useReduceMotion();
  const insets = useSafeAreaInsets();

  if (!message) {
    return null;
  }

  return (
    <Modal
      transparent
      animationType={reduceMotion ? 'none' : 'slide'}
      visible
      onRequestClose={() => onDismiss(message.id)}
    >
      <View style={styles.overlay}>
        <View
          style={[
            styles.sheet,
            { paddingBottom: bottomSafePadding(insets.bottom, spacing.lg) },
          ]}
          accessibilityViewIsModal
          accessibilityLabel="Welcome sheet"
          testID="welcome-sheet"
          collapsable={false}
        >
          <Text variant="heading">{message.title}</Text>
          <Text variant="body" tone="muted">
            {message.body}
          </Text>
          <Button
            label={message.ctaLabel}
            onPress={() => {
              onDismiss(message.id);
              router.push(message.ctaHref as '/');
            }}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Dismiss message"
            testID="dismiss-message"
            onPress={() => onDismiss(message.id)}
            style={styles.dismiss}
          >
            <Text variant="caption" tone="muted">
              Dismiss
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(41, 37, 31, 0.28)',
  },
  sheet: {
    backgroundColor: colors.ivory,
    padding: spacing.lg,
    gap: spacing.md,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
  },
  dismiss: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
