import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { bottomSafePadding } from '@/layout/safeArea';
import { selectedFilterInputs } from '@/storefront/catalogBrowse';
import type { CatalogFilter, ProductFilterInput } from '@/storefront/types';
import { useReduceMotion } from '@/theme/useReduceMotion';
import { colors, radii, spacing } from '@/theme/tokens';

type Props = {
  filters: CatalogFilter[];
  selectedIds: string[];
  onApply: (selectedIds: string[], inputs: ProductFilterInput[]) => void;
};

export function FilterSheet({ filters, selectedIds, onApply }: Props) {
  const reduceMotion = useReduceMotion();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<string[]>(selectedIds);
  const values = useMemo(() => filters.flatMap((filter) => filter.values), [filters]);
  const visibleFilters = filters.filter(
    (filter) => filter.type === 'LIST' || filter.type === 'BOOLEAN',
  );

  if (visibleFilters.length === 0) {
    return null;
  }

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          selectedIds.length > 0 ? `Filters, ${selectedIds.length} selected` : 'Filters'
        }
        testID="open-filters"
        onPress={() => {
          setDraft(selectedIds);
          setOpen(true);
        }}
        style={styles.trigger}
      >
        <Text variant="bodySmall">
          {selectedIds.length > 0 ? `Filters (${selectedIds.length})` : 'Filters'}
        </Text>
      </Pressable>
      <Modal
        visible={open}
        animationType={reduceMotion ? 'none' : 'slide'}
        onRequestClose={() => setOpen(false)}
      >
        <View
          style={[
            styles.sheet,
            {
              paddingTop: bottomSafePadding(insets.top, spacing.lg),
              paddingBottom: bottomSafePadding(insets.bottom, spacing.lg),
            },
          ]}
          testID="filter-sheet"
        >
          <Text variant="title">Filters</Text>
          <ScrollView contentContainerStyle={styles.content}>
            {visibleFilters.map((filter) => (
              <View key={filter.id} style={styles.group}>
                <Text variant="heading">{filter.label}</Text>
                <View style={styles.values}>
                  {filter.values.map((value) => {
                    const selected = draft.includes(value.id);
                    return (
                      <Pressable
                        key={value.id}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                        accessibilityLabel={`${filter.label}: ${value.label}`}
                        onPress={() =>
                          setDraft((current) =>
                            current.includes(value.id)
                              ? current.filter((id) => id !== value.id)
                              : [...current, value.id],
                          )
                        }
                        style={[styles.chip, selected && styles.chipSelected]}
                      >
                        <Text variant="bodySmall" tone={selected ? 'ivory' : 'espresso'}>
                          {value.label} ({value.count})
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ))}
          </ScrollView>
          <View style={styles.actions}>
            <Button
              label="Clear"
              variant="secondary"
              onPress={() => {
                setDraft([]);
                onApply([], []);
                setOpen(false);
              }}
            />
            <Button
              label="Apply filters"
              onPress={() => {
                onApply(draft, selectedFilterInputs(draft, values));
                setOpen(false);
              }}
            />
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    minHeight: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.sand,
    justifyContent: 'center',
    backgroundColor: colors.linen,
    alignSelf: 'flex-start',
  },
  sheet: {
    flex: 1,
    backgroundColor: colors.ivory,
    padding: spacing.lg,
    paddingTop: spacing.xxl,
    gap: spacing.md,
  },
  content: {
    gap: spacing.lg,
    paddingBottom: spacing.xl,
  },
  group: {
    gap: spacing.sm,
  },
  values: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  chip: {
    minHeight: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.sand,
    justifyContent: 'center',
  },
  chipSelected: {
    backgroundColor: colors.copper,
    borderColor: colors.copper,
  },
  actions: {
    gap: spacing.sm,
  },
});
