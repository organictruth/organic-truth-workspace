import { Link } from 'expo-router';
import { Pressable, StyleSheet, useWindowDimensions } from 'react-native';

import { Text } from '@/components/Text';
import { useTheme } from '@/theme/ThemeProvider';
import { layout, radii, spacing } from '@/theme/tokens';

export function SearchField() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const marginHorizontal =
    width >= 768 ? layout.screenPaddingTablet : layout.screenPaddingPhone;

  return (
    <Link href="/search" asChild>
      <Pressable
        accessibilityRole="search"
        accessibilityLabel="Search by text, image, or barcode"
        testID="shop-search-field"
        style={StyleSheet.flatten([
          styles.field,
          { backgroundColor: theme.surface, marginHorizontal },
        ])}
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
    minHeight: 48,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
  },
});
