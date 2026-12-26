import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Text } from '@/components/Text';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing, touchTarget } from '@/theme/tokens';

type Props = {
  title: string;
  children: ReactNode;
  testID?: string;
};

export function Accordion({ title, children, testID }: Props) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <View style={[styles.wrap, { borderBottomColor: theme.border }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={title}
        testID={testID}
        onPress={() => setOpen((value) => !value)}
        style={styles.header}
      >
        <Text variant="body">{title}</Text>
        <View style={open ? styles.caretOpen : null}>
          <Icon name="caret-down" size={18} color={theme.textMuted} />
        </View>
      </Pressable>
      {open ? <View style={styles.body}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  header: {
    minHeight: touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  caretOpen: {
    transform: [{ rotate: '180deg' }],
  },
  body: {
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
});
