import { useEffect, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { CUSTOMER_PROFILE_QUERY, CUSTOMER_UPDATE_MUTATION } from '@/account/documents';
import { customerAccountFetch } from '@/auth/customerAccountApi';
import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/tokens';

export default function ProfileScreen() {
  const theme = useTheme();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    void customerAccountFetch<{
      customer: {
        firstName?: string | null;
        lastName?: string | null;
        emailAddress?: { emailAddress?: string | null } | null;
      };
    }>(CUSTOMER_PROFILE_QUERY)
      .then((data) => {
        setFirstName(data.customer.firstName ?? '');
        setLastName(data.customer.lastName ?? '');
        setEmail(data.customer.emailAddress?.emailAddress ?? '');
      })
      .catch((error: unknown) => {
        setNotice(error instanceof Error ? error.message : 'Unable to load profile');
      });
  }, []);

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <Text variant="title">Profile</Text>
      <Text variant="bodySmall" tone="muted">
        {email || 'Email is available after sign-in.'}
      </Text>
      <TextInput
        value={firstName}
        onChangeText={setFirstName}
        accessibilityLabel="First name"
        placeholder="First name"
        placeholderTextColor={theme.textMuted}
        style={[styles.input, { color: theme.text, backgroundColor: theme.surface }]}
      />
      <TextInput
        value={lastName}
        onChangeText={setLastName}
        accessibilityLabel="Last name"
        placeholder="Last name"
        placeholderTextColor={theme.textMuted}
        style={[styles.input, { color: theme.text, backgroundColor: theme.surface }]}
      />
      {notice ? (
        <Text variant="bodySmall" tone="muted">
          {notice}
        </Text>
      ) : null}
      <Button
        label="Save profile"
        onPress={() => {
          void customerAccountFetch(CUSTOMER_UPDATE_MUTATION, {
            input: { firstName, lastName },
          })
            .then(() => setNotice('Profile saved.'))
            .catch((error: unknown) => {
              setNotice(
                error instanceof Error ? error.message : 'Unable to save profile',
              );
            });
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: spacing.lg, gap: spacing.md },
  input: {
    minHeight: 48,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
  },
});
