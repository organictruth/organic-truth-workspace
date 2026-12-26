import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { useAuth } from '@/auth/AuthProvider';
import { BrandHeader } from '@/components/BrandHeader';
import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { ACCOUNT_DELETION_WEB_URL, PRIVACY_POLICY_URL } from '@/config/links';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';

export default function AccountScreen() {
  const auth = useAuth();
  const router = useRouter();
  const theme = useTheme();

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: theme.background }]}
      edges={['top']}
      testID="account-screen"
    >
      <BrandHeader title="Account" />
      <ScrollView contentContainerStyle={styles.body}>
        <Text variant="title">Account</Text>
        {auth.session ? (
          <Text variant="body" tone="muted">
            Signed in{auth.session.email ? ` as ${auth.session.email}` : ''}.
          </Text>
        ) : (
          <Text variant="body" tone="muted">
            Sign in to see orders, addresses, and saved details.
          </Text>
        )}
        {auth.error ? (
          <Text variant="bodySmall" tone="copper">
            {auth.error}
          </Text>
        ) : null}
        {auth.session ? (
          <View style={styles.links}>
            <AccountLink
              label="Profile"
              onPress={() => router.push('/account/profile')}
            />
            <AccountLink
              label="Addresses"
              onPress={() => router.push('/account/addresses')}
            />
            <AccountLink
              label="Orders"
              testID="orders-link"
              onPress={() => router.push('/account/orders')}
            />
            <AccountLink
              label="Notification settings"
              onPress={() => router.push('/account/notifications')}
            />
            <AccountLink
              label="Delete account"
              testID="account-deletion-link"
              onPress={() => router.push('/account/delete')}
            />
            <Button
              label="Sign out"
              variant="secondary"
              onPress={() => void auth.signOut()}
            />
          </View>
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
      </ScrollView>
      {!auth.session ? (
        <View style={[styles.actions, { borderTopColor: theme.border }]}>
          <Button
            label="Sign In"
            testID="sign-in-button"
            onPress={() => void auth.signIn()}
          />
          <Button
            label="Create Account"
            variant="secondary"
            testID="create-account-button"
            onPress={() => void auth.createAccount()}
          />
        </View>
      ) : null}
    </SafeAreaView>
  );
}

function AccountLink({
  label,
  onPress,
  testID,
}: {
  label: string;
  onPress: () => void;
  testID?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      testID={testID}
      onPress={onPress}
      style={styles.link}
    >
      <Text variant="body">{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  body: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  links: { gap: spacing.sm },
  link: { minHeight: 44, justifyContent: 'center' },
  actions: {
    padding: spacing.lg,
    gap: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
});
