import { Image } from 'expo-image';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { Text } from '@/components/Text';
import { useTheme } from '@/theme/ThemeProvider';
import { layout, spacing } from '@/theme/tokens';

type Props = {
  title?: string;
  collapsed?: boolean;
};

export function BrandHeader({ title, collapsed = false }: Props) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const paddingHorizontal =
    width >= 768 ? layout.screenPaddingTablet : layout.screenPaddingPhone;

  return (
    <View
      style={[
        styles.header,
        {
          backgroundColor: theme.background,
          paddingHorizontal,
        },
      ]}
    >
      <Image
        source={require('../../assets/brand/logo-gold-fire-o-520w.png')}
        style={styles.logo}
        contentFit="contain"
        accessibilityLabel="Organic Truth"
      />
      {collapsed && title ? (
        <Text variant="heading" numberOfLines={1} style={styles.title}>
          {title}
        </Text>
      ) : (
        <View style={styles.title} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingVertical: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 52,
  },
  logo: {
    width: 28,
    height: 34,
  },
  title: {
    flex: 1,
  },
});
