import { useRouter } from 'expo-router';

import { useBag } from '@/bag/BagProvider';
import { IconButton } from '@/components/IconButton';

type Props = {
  color?: string;
};

export function BagButton({ color }: Props) {
  const router = useRouter();
  const bag = useBag();
  const count = bag.itemCount;
  const label = count > 0 ? `Open bag, ${count} items` : 'Open bag';

  return (
    <IconButton
      name="bag"
      label={label}
      badge={count}
      color={color}
      testID="open-bag"
      onPress={() => router.push('/bag')}
    />
  );
}
