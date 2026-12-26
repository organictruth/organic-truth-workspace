export const heroAssets: Record<string, number> = {
  'shop-home-01-crystal-wind-chime-portrait':
    require('../../assets/heroes/shop-home-01-crystal-wind-chime-portrait.jpg') as number,
  'shop-home-01-crystal-wind-chime-landscape':
    require('../../assets/heroes/shop-home-01-crystal-wind-chime-landscape.jpg') as number,
  'shop-home-02-pearl-set-portrait':
    require('../../assets/heroes/shop-home-02-pearl-set-portrait.jpg') as number,
  'shop-home-02-pearl-set-landscape':
    require('../../assets/heroes/shop-home-02-pearl-set-landscape.jpg') as number,
  'seasonal-winter-fox-sweatshirt-portrait':
    require('../../assets/heroes/seasonal-winter-fox-sweatshirt-portrait.jpg') as number,
  'seasonal-winter-fox-sweatshirt-landscape':
    require('../../assets/heroes/seasonal-winter-fox-sweatshirt-landscape.jpg') as number,
  'seasonal-valentines-heart-jewelry-set-portrait':
    require('../../assets/heroes/seasonal-valentines-heart-jewelry-set-portrait.jpg') as number,
  'seasonal-valentines-heart-jewelry-set-landscape':
    require('../../assets/heroes/seasonal-valentines-heart-jewelry-set-landscape.jpg') as number,
  'tile-cozy-winter-leopard-robe-portrait':
    require('../../assets/heroes/tile-cozy-winter-leopard-robe-portrait.jpg') as number,
  'tile-cozy-winter-leopard-robe-landscape':
    require('../../assets/heroes/tile-cozy-winter-leopard-robe-landscape.jpg') as number,
  'tile-new-year-sequin-gown-portrait':
    require('../../assets/heroes/tile-new-year-sequin-gown-portrait.jpg') as number,
  'tile-new-year-sequin-gown-landscape':
    require('../../assets/heroes/tile-new-year-sequin-gown-landscape.jpg') as number,
  'tile-after-christmas-pearl-set-portrait':
    require('../../assets/heroes/tile-after-christmas-pearl-set-portrait.jpg') as number,
  'tile-after-christmas-pearl-set-landscape':
    require('../../assets/heroes/tile-after-christmas-pearl-set-landscape.jpg') as number,
  'tile-valentines-day-gifts-heart-set-portrait':
    require('../../assets/heroes/tile-valentines-day-gifts-heart-set-portrait.jpg') as number,
  'tile-valentines-day-gifts-heart-set-landscape':
    require('../../assets/heroes/tile-valentines-day-gifts-heart-set-landscape.jpg') as number,
  'tile-striped-cardigan-portrait':
    require('../../assets/heroes/tile-striped-cardigan-portrait.jpg') as number,
  'tile-striped-cardigan-landscape':
    require('../../assets/heroes/tile-striped-cardigan-landscape.jpg') as number,
  'tile-leopard-puffer-vest-portrait':
    require('../../assets/heroes/tile-leopard-puffer-vest-portrait.jpg') as number,
  'tile-leopard-puffer-vest-landscape':
    require('../../assets/heroes/tile-leopard-puffer-vest-landscape.jpg') as number,
};

export function heroAsset(key: string | undefined): number | undefined {
  if (!key) {
    return undefined;
  }
  return heroAssets[key];
}
