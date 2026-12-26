import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/AuthProvider';
import {
  peekIncompleteSignInMessage,
  subscribeIncompleteSignIn,
} from '@/auth/callbackReturn';
import { BrandHeader } from '@/components/BrandHeader';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Text } from '@/components/Text';
import { env } from '@/config/env';
import { ACCOUNT_DELETION_WEB_URL, PRIVACY_POLICY_URL } from '@/config/links';
import { bottomSafePadding } from '@/layout/safeArea';
import { useTabContentInset } from '@/layout/useTabContentInset';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';

export default function AccountScreen() {
  const auth = useAuth();
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const tabBarOwnsBottomInset = width < 768;
  const [callbackMessage, setCallbackMessage] = useState(peekIncompleteSignInMessage);
  const [collapsed, setCollapsed] = useState(false);
  const [footerHeight, setFooterHeight] = useState(0);
  const tabInset = useTabContentInset();

  useEffect(() => {
    return subscribeIncompleteSignIn(() => {
      setCallbackMessage(peekIncompleteSignInMessage());
    });
  }, []);

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: theme.background }]}
      edges={['top']}
      testID="account-screen"
    >
      <BrandHeader title="Account" collapsed={collapsed} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.body,
          {
            paddingBottom: auth.session
              ? tabInset
              : Math.max(footerHeight, spacing.xxl) + spacing.lg,
          },
        ]}
        onScroll={(event: NativeSyntheticEvent<NativeScrollEvent>) => {
          setCollapsed(event.nativeEvent.contentOffset.y > 36);
        }}
        scrollEventThrottle={16}
      >
        <Text variant="title">Your Organic Truth account</Text>
        {auth.session ? (
          <Text variant="body" tone="muted">
            Signed in{auth.session.email ? ` as ${auth.session.email}` : ''}.
          </Text>
        ) : (
          <Text variant="body" tone="muted">
            Sign in to see orders, addresses, and saved details.
          </Text>
        )}
        {!auth.session ? (
          <View style={styles.benefits}>
            <BenefitRow icon="orders" label="Orders and tracking" />
            <BenefitRow icon="saved" label="Saved pieces" />
            <BenefitRow icon="early-access" label="Early access" />
          </View>
        ) : null}
        {auth.error || callbackMessage ? (
          <Text variant="bodySmall" tone="copper" testID="sign-in-message">
            {auth.error ?? callbackMessage}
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
            <Button
              label="Sign out"
              variant="secondary"
              onPress={() => void auth.signOut()}
            />
          </View>
        ) : null}
        <View style={styles.help} testID="help-legal">
          <Text variant="caption" tone="muted" style={styles.helpLabel}>
            Help & legal
          </Text>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={`Email support at ${env.supportEmail}`}
            testID="support-email-link"
            onPress={() => {
              void Linking.openURL(`mailto:${env.supportEmail}`);
            }}
            style={styles.link}
          >
            <Text variant="bodySmall" tone="muted">
              {env.supportEmail}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel="Privacy policy"
            testID="privacy-policy-link"
            onPress={() => {
              void Linking.openURL(PRIVACY_POLICY_URL);
            }}
            style={styles.link}
          >
            <Text variant="bodySmall" tone="muted">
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
            <Text variant="bodySmall" tone="muted">
              Account deletion on the web
            </Text>
          </Pressable>
          {auth.session ? (
            <AccountLink
              label="Delete account"
              testID="account-deletion-link"
              onPress={() => router.push('/account/delete')}
            />
          ) : null}
        </View>
      </ScrollView>
      {!auth.session ? (
        <View
          onLayout={(event) => {
            setFooterHeight(event.nativeEvent.layout.height);
          }}
          style={[
            styles.actions,
            {
              backgroundColor: theme.background,
              borderTopColor: theme.border,
              paddingBottom: tabBarOwnsBottomInset
                ? spacing.lg
                : bottomSafePadding(insets.bottom, spacing.lg),
            },
          ]}
          testID="account-actions"
        >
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

function BenefitRow({
  icon,
  label,
}: {
  icon: 'orders' | 'saved' | 'early-access';
  label: string;
}) {
  const theme = useTheme();
  return (
    <View style={styles.benefit}>
      <Icon name={icon} color={theme.text} />
      <Text variant="body">{label}</Text>
    </View>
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
  scroll: { flex: 1 },
  body: {
    padding: spacing.lg,
    gap: spacing.md,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  benefits: {
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  benefit: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  links: { gap: spacing.sm },
  help: {
    gap: spacing.xs,
    paddingTop: spacing.lg,
  },
  helpLabel: {
    textTransform: 'uppercase',
  },
  link: { minHeight: 44, justifyContent: 'center' },
  actions: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: spacing.lg,
    gap: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
});
