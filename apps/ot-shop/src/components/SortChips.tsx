import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { Text } from '@/components/Text';
import { colors, radii, spacing } from '@/theme/tokens';

type Option<T extends string> = {
  id: T;
  label: string;
};

type Props<T extends string> = {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  testID?: string;
};

export function SortChips<T extends string>({
  options,
  value,
  onChange,
  testID,
}: Props<T>) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      testID={testID}
    >
      {options.map((option) => {
        const selected = option.id === value;
        return (
          <Pressable
            key={option.id}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={`Sort by ${option.label}`}
            testID={`sort-chip-${option.id}`}
            onPress={() => onChange(option.id)}
            style={[styles.chip, selected && styles.selected]}
          >
            <Text variant="bodySmall" tone={selected ? 'ivory' : 'espresso'}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: spacing.xs,
    paddingVertical: spacing.xs,
  },
  chip: {
    minHeight: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.sand,
    justifyContent: 'center',
    backgroundColor: colors.linen,
  },
  selected: {
    backgroundColor: colors.copper,
    borderColor: colors.copper,
  },
});
