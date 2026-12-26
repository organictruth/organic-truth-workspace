import { Platform } from 'react-native';

import { layout, spacing } from '@/theme/tokens';

export function tabBarContentInset(bottomInset: number, width: number): number {
  if (width >= 768) {
    return spacing.xxl;
  }
  const bar =
    spacing.sm +
    Math.max(layout.tabBarHeight, 52) +
    Math.max(bottomInset, spacing.sm) +
    (Platform.OS === 'ios' ? spacing.sm : 0);
  return bar + spacing.lg;
}
