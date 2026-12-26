import { Image } from 'expo-image';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { Text } from '@/components/Text';
import { useTheme } from '@/theme/ThemeProvider';
import { layout, spacing } from '@/theme/tokens';

type Props = {
  title?: string;
};

export function BrandHeader({ title = 'Shop' }: Props) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const paddingHorizontal =
    width >= 768 ? layout.screenPaddingTablet : layout.screenPaddingPhone;

  return (
    <View
      style={[styles.header, { backgroundColor: theme.background, paddingHorizontal }]}
    >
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
    paddingVertical: spacing.sm,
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
