import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, TextInput } from 'react-native';

import {
  CUSTOMER_ADDRESS_CREATE_MUTATION,
  CUSTOMER_PROFILE_QUERY,
} from '@/account/documents';
import { customerAccountFetch } from '@/auth/customerAccountApi';
import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/tokens';

type Address = {
  id: string;
  address1?: string | null;
  city?: string | null;
  zoneCode?: string | null;
  zip?: string | null;
  countryCode?: string | null;
};

export default function AddressesScreen() {
  const theme = useTheme();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [address1, setAddress1] = useState('');
  const [city, setCity] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  const load = () =>
    customerAccountFetch<{
      customer: { addresses?: { nodes?: Address[] | null } | null };
    }>(CUSTOMER_PROFILE_QUERY).then((data) => {
      setAddresses(data.customer.addresses?.nodes ?? []);
    });

  useEffect(() => {
    void load().catch((error: unknown) => {
      setNotice(error instanceof Error ? error.message : 'Unable to load addresses');
    });
  }, []);

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.screen}
    >
      <Text variant="title">Addresses</Text>
      {addresses.length === 0 ? (
        <Text variant="body" tone="muted">
          No saved addresses yet.
        </Text>
      ) : (
        addresses.map((address) => (
          <Text key={address.id} variant="body">
            {[address.address1, address.city, address.zoneCode, address.zip]
              .filter(Boolean)
              .join(', ')}
          </Text>
        ))
      )}
      <TextInput
        value={address1}
        onChangeText={setAddress1}
        accessibilityLabel="Street address"
        placeholder="Street address"
        placeholderTextColor={theme.textMuted}
        style={[styles.input, { color: theme.text, backgroundColor: theme.surface }]}
      />
      <TextInput
        value={city}
        onChangeText={setCity}
        accessibilityLabel="City"
        placeholder="City"
        placeholderTextColor={theme.textMuted}
        style={[styles.input, { color: theme.text, backgroundColor: theme.surface }]}
      />
      {notice ? (
        <Text variant="bodySmall" tone="muted">
          {notice}
        </Text>
      ) : null}
      <Button
        label="Save address"
        onPress={() => {
          void customerAccountFetch(CUSTOMER_ADDRESS_CREATE_MUTATION, {
            address: { address1, city, countryCode: 'US' },
          })
            .then(() => load())
            .then(() => setNotice('Address saved.'))
            .catch((error: unknown) => {
              setNotice(
                error instanceof Error ? error.message : 'Unable to save address',
              );
            });
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { padding: spacing.lg, gap: spacing.md },
  input: {
    minHeight: 48,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
  },
});
