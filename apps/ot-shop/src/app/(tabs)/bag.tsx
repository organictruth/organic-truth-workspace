import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useBag } from '@/bag/BagProvider';
import { BrandHeader } from '@/components/BrandHeader';
import { Button } from '@/components/Button';
import { CatalogImage } from '@/components/CatalogImage';
import { Price } from '@/components/Price';
import { Text } from '@/components/Text';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';

export default function BagScreen() {
  const bag = useBag();
  const theme = useTheme();

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: theme.background }]}
      edges={['top']}
    >
      <BrandHeader title="Bag" />
      <ScrollView contentContainerStyle={styles.content}>
        <Text variant="title">Bag</Text>
        {bag.lines.length === 0 ? (
          <Text variant="body" tone="muted">
            Your bag is empty.
          </Text>
        ) : (
          bag.lines.map((line) => (
            <View key={line.variantId} style={styles.line}>
              <CatalogImage image={line.image} style={styles.thumb} />
              <View style={styles.meta}>
                <Text variant="body">{line.title}</Text>
                <Text variant="bodySmall" tone="muted">
                  {line.variantTitle === 'Default Title'
                    ? `Qty ${line.quantity}`
                    : `${line.variantTitle} · Qty ${line.quantity}`}
                </Text>
                <Price price={line.price} />
                <Button
                  label="Remove"
                  variant="ghost"
                  onPress={() => bag.removeItem(line.variantId)}
                />
              </View>
            </View>
          ))
        )}
        <Text variant="caption" tone="muted">
          Checkout handoff arrives in a later week.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl },
  line: { flexDirection: 'row', gap: spacing.md },
  thumb: { width: 88, height: 110 },
  meta: { flex: 1, gap: spacing.xs },
});
