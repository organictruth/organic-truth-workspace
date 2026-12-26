import { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { ProductCard } from '@/components/ProductCard';
import { Text } from '@/components/Text';
import { getStorefrontClient } from '@/storefront/client';
import type { ProductCardModel } from '@/storefront/types';
import { colors, fonts, radii, spacing } from '@/theme/tokens';

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<ProductCardModel[]>([]);
  const [searched, setSearched] = useState(false);
  const [modeNotice, setModeNotice] = useState<string | null>(null);

  return (
    <ScrollView style={styles.safe} contentContainerStyle={styles.content}>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search by text, image, or barcode"
        placeholderTextColor={colors.espressoSoft}
        accessibilityLabel="Search by text, image, or barcode"
        style={styles.input}
      />
      <Button
        label="Search"
        onPress={() => {
          setModeNotice(null);
          void getStorefrontClient()
            .search(query)
            .then((items) => {
              setResults(items);
              setSearched(true);
            });
        }}
      />
      <View style={styles.modes}>
        <Button
          label="Image search"
          variant="secondary"
          onPress={() =>
            setModeNotice('Image search arrives in a later week. Text search works now.')
          }
        />
        <Button
          label="Barcode search"
          variant="secondary"
          onPress={() =>
            setModeNotice(
              'Barcode search arrives in a later week. Text search works now.',
            )
          }
        />
      </View>
      {modeNotice ? (
        <Text variant="bodySmall" tone="muted">
          {modeNotice}
        </Text>
      ) : null}
      {searched && results.length === 0 ? (
        <Text variant="body" tone="muted">
          No pieces matched that search.
        </Text>
      ) : null}
      <View style={styles.grid}>
        {results.map((product) => (
          <ProductCard key={product.id} product={product} width={156} />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.ivory },
  content: { padding: spacing.lg, gap: spacing.md },
  input: {
    minHeight: 48,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    color: colors.espresso,
    fontFamily: fonts.body,
    backgroundColor: colors.linen,
  },
  modes: {
    gap: spacing.sm,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
});
