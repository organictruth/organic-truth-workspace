export const mockImages = {
  hero: require('../../assets/mock/hero-example.png') as number,
  linenThrow: require('../../assets/mock/example-linen-throw.png') as number,
  stonewareMug: require('../../assets/mock/example-stoneware-mug.png') as number,
  cedarTray: require('../../assets/mock/example-cedar-tray.png') as number,
  woolScarf: require('../../assets/mock/example-wool-scarf.png') as number,
  brassCandlestick: require('../../assets/mock/example-brass-candlestick.png') as number,
  cottonTote: require('../../assets/mock/example-cotton-tote.png') as number,
  glassCarafe: require('../../assets/mock/example-glass-carafe.png') as number,
  oakBoard: require('../../assets/mock/example-oak-board.png') as number,
  home: require('../../assets/mock/example-home.png') as number,
  table: require('../../assets/mock/example-table.png') as number,
  wear: require('../../assets/mock/example-wear.png') as number,
  winter: require('../../assets/mock/example-winter.png') as number,
  valentines: require('../../assets/mock/example-valentines.png') as number,
} as const;

export const mockImageByKey: Record<string, number> = {
  'hero-example': mockImages.hero,
  'example-home': mockImages.home,
  'example-table': mockImages.table,
  'example-wear': mockImages.wear,
  'example-winter': mockImages.winter,
  'example-valentines': mockImages.valentines,
};
