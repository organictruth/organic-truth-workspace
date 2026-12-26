import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

import {
  HERO_SCRIM_BOTTOM_OPACITY,
  HERO_SCRIM_TOP_OPACITY,
  type HeroScrimTone,
} from '@/theme/heroScrim';
import { brand } from '@/theme/tokens';

type Props = {
  tone?: HeroScrimTone;
  top?: boolean;
};

function rgba(hex: string, opacity: number): string {
  const value = hex.replace('#', '');
  const red = Number.parseInt(value.slice(0, 2), 16);
  const green = Number.parseInt(value.slice(2, 4), 16);
  const blue = Number.parseInt(value.slice(4, 6), 16);
  return `rgba(${red}, ${green}, ${blue}, ${opacity})`;
}

export function HeroScrim({ tone = 'dark', top = true }: Props) {
  const base = tone === 'light' ? brand.linen : brand.espresso;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {top ? (
        <LinearGradient
          colors={[rgba(base, HERO_SCRIM_TOP_OPACITY), rgba(base, 0)]}
          locations={[0, 0.15]}
          style={styles.top}
        />
      ) : null}
      <LinearGradient
        colors={[rgba(base, 0), rgba(base, HERO_SCRIM_BOTTOM_OPACITY)]}
        locations={[0.75, 1]}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  top: {
    position: 'absolute',
    top: 0,
    right: 0,
    left: 0,
    height: '15%',
  },
});
