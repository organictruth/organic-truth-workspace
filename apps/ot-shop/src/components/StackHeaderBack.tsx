import { useRouter } from 'expo-router';
import { Pressable } from 'react-native';

import { Text } from '@/components/Text';

export function StackHeaderBack() {
  const router = useRouter();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Back"
      testID="stack-back"
      onPress={() => {
        if (router.canGoBack()) {
          router.back();
          return;
        }
        router.replace('/');
      }}
      style={{ minHeight: 44, minWidth: 44, justifyContent: 'center', paddingRight: 8 }}
    >
      <Text variant="bodySmall">Back</Text>
    </Pressable>
  );
}
