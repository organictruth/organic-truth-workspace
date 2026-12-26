import { useRouter } from 'expo-router';

import { IconButton } from '@/components/IconButton';

export function StackHeaderBack() {
  const router = useRouter();

  return (
    <IconButton
      name="back"
      label="Back"
      testID="stack-back"
      onPress={() => {
        if (router.canGoBack()) {
          router.back();
          return;
        }
        router.replace('/');
      }}
    />
  );
}
