import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/AuthProvider';
import { useBag } from '@/bag/BagProvider';
import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { env } from '@/config/env';
import { bottomSafePadding } from '@/layout/safeArea';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';
import { useWishlist } from '@/wishlist/WishlistProvider';

const DELETION_KEY = 'ot-shop.deletion-request';

export default function DeleteAccountScreen() {
  const auth = useAuth();
  const bag = useBag();
  const wishlist = useWishlist();
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [notice, setNotice] = useState<string | null>(null);

  return (
    <View
      style={[
        styles.screen,
        {
          backgroundColor: theme.background,
          paddingBottom: bottomSafePadding(insets.bottom, spacing.lg),
        },
      ]}
    >
      <Text variant="title">Delete account</Text>
      <Text variant="body" tone="muted">
        Shopify does not offer a customer delete mutation. Confirming records a deletion
        request, clears this device, and signs you out. Staff then erase the customer in
        Shopify. The account is not gone until that erasure finishes.
      </Text>
      {notice ? (
        <Text variant="bodySmall" tone="muted">
          {notice}
        </Text>
      ) : null}
      <Button
        label="Confirm deletion request"
        testID="confirm-deletion"
        onPress={() => {
          if (!auth.session) {
            setNotice('Sign in to request account deletion.');
            return;
          }
          void AsyncStorage.setItem(
            DELETION_KEY,
            JSON.stringify({
              customerId: auth.session.customerId,
              email: auth.session.email,
              requestedAt: new Date().toISOString(),
              supportEmail: env.supportEmail,
            }),
          )
            .then(() => wishlist.clear())
            .then(() => bag.clearBag())
            .then(() => auth.signOut())
            .then(() => {
              setNotice(
                'Deletion request recorded. You are signed out. We will confirm when erasure is complete.',
              );
              router.replace('/account');
            });
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: spacing.lg, gap: spacing.md },
});
