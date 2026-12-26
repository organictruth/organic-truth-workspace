import { brand } from '@/theme/tokens';

export type HeroScrimTone = 'dark' | 'light';

export const HERO_SCRIM_BOTTOM_OPACITY = 0.65;
export const HERO_SCRIM_TOP_OPACITY = 0.35;

export function heroScrimTone(value: unknown): HeroScrimTone {
  return value === 'light' ? 'light' : 'dark';
}

export function compositeOver(
  foreground: string,
  background: string,
  opacity: number,
): string {
  const front = foreground.replace('#', '');
  const back = background.replace('#', '');
  const channel = (index: number) =>
    Math.round(
      opacity * Number.parseInt(front.slice(index, index + 2), 16) +
        (1 - opacity) * Number.parseInt(back.slice(index, index + 2), 16),
    );
  return `#${[channel(0), channel(2), channel(4)]
    .map((value) => value.toString(16).padStart(2, '0'))
    .join('')}`;
}

export function heroScrimGuaranteedBackground(tone: HeroScrimTone): string {
  if (tone === 'light') {
    return compositeOver(brand.linen, '#000000', HERO_SCRIM_BOTTOM_OPACITY);
  }
  return compositeOver(brand.espresso, '#FFFFFF', HERO_SCRIM_BOTTOM_OPACITY);
}

export function heroScrimTextColor(tone: HeroScrimTone): string {
  return tone === 'light' ? brand.espresso : brand.ivory;
}
