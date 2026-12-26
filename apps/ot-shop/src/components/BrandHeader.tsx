import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';
import { colors, spacing } from '@/theme/tokens';

type Props = {
  title?: string;
};

export function BrandHeader({ title = 'Shop' }: Props) {
  return (
    <View style={styles.header}>
      <Image
        source={require('../../assets/brand/logo-gold-fire-o-520w.png')}
        style={styles.logo}
        contentFit="contain"
        accessibilityLabel="Organic Truth"
      />
      <View style={styles.copy}>
        <Text variant="heading">{title}</Text>
        <Text variant="caption" tone="muted">
          Michigan to the world
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.ivory,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  logo: {
    width: 62,
    height: 76,
  },
  copy: {
    flex: 1,
    gap: 2,
  },
});
