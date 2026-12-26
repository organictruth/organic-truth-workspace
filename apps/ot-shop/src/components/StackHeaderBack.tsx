import { useRouter } from 'expo-router';

import { IconButton } from '@/components/IconButton';

export function StackHeaderBack({ backed = false }: { backed?: boolean }) {
  const router = useRouter();

  return (
    <IconButton
      name="back"
      label="Back"
      testID="stack-back"
      backed={backed}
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
