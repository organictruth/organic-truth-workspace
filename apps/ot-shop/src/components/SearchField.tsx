import { Link } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { Text } from '@/components/Text';
import { colors, radii, spacing } from '@/theme/tokens';

export function SearchField() {
  return (
    <Link href="/search" asChild>
      <Pressable
        accessibilityRole="search"
        accessibilityLabel="Search by text, image, or barcode"
        testID="shop-search-field"
        style={styles.field}
      >
        <Text variant="bodySmall" tone="muted">
          Search by text, image, or barcode
        </Text>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  field: {
    marginHorizontal: spacing.lg,
    minHeight: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.linen,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
  },
});
