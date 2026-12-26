import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { tabBarContentInset } from '@/layout/tabInset';

export function useTabContentInset(): number {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  return tabBarContentInset(insets.bottom, width);
}
