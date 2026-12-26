import Svg, { Path } from 'react-native-svg';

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

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {glyph(name, tint, filled)}
    </Svg>
  );
}

function glyph(name: IconName, color: string, filled: boolean) {
  const stroke = {
    stroke: color,
    strokeWidth: 1.25,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  switch (name) {
    case 'back':
      return <Path d="M14.5 5.5 8 12l6.5 6.5" {...stroke} />;
    case 'bag':
      return (
        <>
          <Path
            d="M6.5 8.5h11l-.8 10.2a1.5 1.5 0 0 1-1.5 1.3H8.8a1.5 1.5 0 0 1-1.5-1.3L6.5 8.5Z"
            {...stroke}
          />
          <Path d="M9 8.5V7a3 3 0 0 1 6 0v1.5" {...stroke} />
        </>
      );
    case 'heart':
    case 'saved':
      return (
        <Path
          d="M12 19.2 5.6 13a3.7 3.7 0 0 1 5.2-5.3L12 8.9l1.2-1.2A3.7 3.7 0 0 1 18.4 13L12 19.2Z"
          fill={filled ? color : 'none'}
          {...stroke}
        />
      );
    case 'orders':
      return (
        <>
          <Path d="M4.8 8.2 12 4.8l7.2 3.4v7.6L12 19.2 4.8 15.8V8.2Z" {...stroke} />
          <Path d="M12 12v7.2M4.8 8.2 12 12l7.2-3.8" {...stroke} />
        </>
      );
    case 'early-access':
      return (
        <Path
          d="M12 4.5v3.2M12 16.3v3.2M4.5 12h3.2M16.3 12h3.2M6.7 6.7l2.2 2.2M15.1 15.1l2.2 2.2M17.3 6.7l-2.2 2.2M8.9 15.1l-2.2 2.2"
          {...stroke}
        />
      );
    case 'caret-down':
      return <Path d="M6.5 9.5 12 15l5.5-5.5" {...stroke} />;
    default: {
      const exhaustive: never = name;
      return exhaustive;
    }
  }
}
