import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';
import {
  colorSwatch,
  findVariantForOptions,
  isColorOption,
  optionValueAvailable,
} from '@/storefront/catalogBrowse';
import type { ProductDetail, ProductVariant } from '@/storefront/types';
import { colors, radii, spacing } from '@/theme/tokens';

type Props = {
  product: ProductDetail;
  variant: ProductVariant | undefined;
  selected: Record<string, string>;
  onSelect: (next: Record<string, string>, variant: ProductVariant | undefined) => void;
};

export function VariantPicker({ product, variant, selected, onSelect }: Props) {
  const options = product.options.filter((option) => option.name !== 'Title');
  if (options.length === 0) {
    return null;
  }

  return (
    <View style={styles.wrap} testID="variant-picker">
      {options.map((option) => (
        <View key={option.name} style={styles.block}>
          <Text variant="caption" tone="muted">
            {option.name}
            {selected[option.name] ? ` · ${selected[option.name]}` : ''}
          </Text>
          <View style={styles.options}>
            {option.values.map((value) => {
              const available = optionValueAvailable(
                product.variants,
                option.name,
                value,
                selected,
              );
              const isSelected = selected[option.name] === value;
              const swatch = isColorOption(option.name) ? colorSwatch(value) : null;
              return (
                <Pressable
                  key={value}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected, disabled: !available }}
                  accessibilityLabel={
                    available
                      ? `${option.name} ${value}`
                      : `${option.name} ${value}, sold out`
                  }
                  disabled={!available}
                  onPress={() => {
                    const next = { ...selected, [option.name]: value };
                    onSelect(next, findVariantForOptions(product.variants, next));
                  }}
                  style={[
                    styles.chip,
                    swatch ? styles.swatchChip : null,
                    isSelected && styles.chipSelected,
                    !available && styles.chipDisabled,
                  ]}
                >
                  {swatch ? (
                    <View
                      style={[
                        styles.swatch,
                        { backgroundColor: swatch },
                        isSelected && styles.swatchSelected,
                      ]}
                    />
                  ) : null}
                  <Text
                    variant="bodySmall"
                    tone={isSelected && !swatch ? 'ivory' : 'espresso'}
                  >
                    {available ? value : `${value} · Sold out`}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
      {variant && !variant.availableForSale ? (
        <Text variant="bodySmall" tone="muted">
          This option is sold out.
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
  block: { gap: spacing.xs },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  chip: {
    minHeight: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.sand,
    justifyContent: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  swatchChip: {
    paddingLeft: spacing.sm,
  },
  chipSelected: {
    backgroundColor: colors.copper,
    borderColor: colors.copper,
  },
  chipDisabled: {
    opacity: 0.45,
  },
  swatch: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: colors.sand,
  },
  swatchSelected: {
    borderColor: colors.ivory,
  },
});
