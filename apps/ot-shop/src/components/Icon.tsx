import { CaretDownIcon } from 'phosphor-react-native/src/icons/CaretDown';
import { CaretLeftIcon } from 'phosphor-react-native/src/icons/CaretLeft';
import { HandbagIcon } from 'phosphor-react-native/src/icons/Handbag';
import { HeartIcon } from 'phosphor-react-native/src/icons/Heart';
import { PackageIcon } from 'phosphor-react-native/src/icons/Package';
import { SparkleIcon } from 'phosphor-react-native/src/icons/Sparkle';

import { useTheme } from '@/theme/ThemeProvider';

export type IconName =
  'back' | 'bag' | 'heart' | 'orders' | 'saved' | 'early-access' | 'caret-down';

type Props = {
  name: IconName;
  size?: number;
  color?: string;
  filled?: boolean;
};

export function Icon({ name, size = 22, color, filled = false }: Props) {
  const theme = useTheme();
  const tint = color ?? theme.text;
  const weight = filled ? 'fill' : 'light';

  switch (name) {
    case 'back':
      return <CaretLeftIcon size={size} color={tint} weight="light" />;
    case 'bag':
      return <HandbagIcon size={size} color={tint} weight="light" />;
    case 'heart':
    case 'saved':
      return <HeartIcon size={size} color={tint} weight={weight} />;
    case 'orders':
      return <PackageIcon size={size} color={tint} weight="light" />;
    case 'early-access':
      return <SparkleIcon size={size} color={tint} weight="light" />;
    case 'caret-down':
      return <CaretDownIcon size={size} color={tint} weight="light" />;
    default: {
      const exhaustive: never = name;
      return exhaustive;
    }
  }
}
