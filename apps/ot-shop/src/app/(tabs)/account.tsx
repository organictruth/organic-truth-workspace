import { useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { createStubCustomerAccountAuth } from '@/auth/stubAuth';
import { BrandHeader } from '@/components/BrandHeader';
import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { ACCOUNT_DELETION_WEB_URL, PRIVACY_POLICY_URL } from '@/config/links';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';

const auth = createStubCustomerAccountAuth();

export default function AccountScreen() {
  const [notice, setNotice] = useState<string | null>(null);
  const theme = useTheme();

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: theme.background }]}
      edges={['top']}
      testID="account-screen"
    >
      <BrandHeader title="Account" />
      <View style={styles.body}>
        <Text variant="title">Account</Text>
        <Text variant="body" tone="muted">
          Sign in to see orders and saved details. Account access arrives in a later week.
        </Text>
        {notice ? (
          <Text variant="bodySmall" tone="copper">
            {notice}
          </Text>
        ) : null}
        <Pressable
          accessibilityRole="link"
          accessibilityLabel="Privacy policy"
          testID="privacy-policy-link"
          onPress={() => {
            void Linking.openURL(PRIVACY_POLICY_URL);
          }}
          style={styles.link}
        >
          <Text variant="bodySmall" tone="copper">
            Privacy policy
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel="Request account deletion"
          testID="account-deletion-link"
          onPress={() => {
            setNotice(
              'Sign in to request account deletion. We will confirm when erasure is complete.',
            );
          }}
          style={styles.link}
        >
          <Text variant="bodySmall" tone="copper">
            Request account deletion
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel="Account deletion on the web"
          onPress={() => {
            void Linking.openURL(ACCOUNT_DELETION_WEB_URL);
          }}
          style={styles.link}
        >
          <Text variant="bodySmall" tone="copper">
            Account deletion on the web
          </Text>
        </Pressable>
      </View>
      <View style={[styles.actions, { borderTopColor: theme.border }]}>
        <Button
          label="Sign In"
          testID="sign-in-button"
          onPress={() => {
            void auth.signIn().then(() => {
              setNotice('Sign-in is stubbed for week 1.');
            });
          }}
        />
        <Button
          label="Create Account"
          variant="secondary"
          testID="create-account-button"
          onPress={() => {
            void auth.createAccount().then(() => {
              setNotice('Account creation is stubbed for week 1.');
            });
          }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  body: { flex: 1, padding: spacing.lg, gap: spacing.md },
  link: { minHeight: 44, justifyContent: 'center' },
  actions: {
    padding: spacing.lg,
    gap: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
