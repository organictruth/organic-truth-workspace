import { mockImages } from '@/storefront/mockImages';
import type {
  CollectionDetail,
  ImageAsset,
  ProductCardModel,
  ProductDetail,
  ProductVariant,
} from '@/storefront/types';

function localImage(local: number, altText: string): ImageAsset {
  return { url: '', altText, local };
}

function variant(
  id: string,
  title: string,
  amount: string,
  options: { name: string; value: string }[],
): ProductVariant {
  return {
    id,
    title,
    availableForSale: true,
    selectedOptions: options,
    price: { amount, currencyCode: 'USD' },
    compareAtPrice: null,
    image: null,
    barcode: id.replace('gid://example/Variant/', 'MOCK'),
    sku: id.replace('gid://example/Variant/', 'SKU-'),
    quantityRule: { minimum: 1, maximum: 10, increment: 1 },
  };
}

function product(input: {
  handle: string;
  title: string;
  amount: string;
  image: ImageAsset;
  description: string;
  options?: { name: string; values: string[] }[];
  variants?: ProductVariant[];
}): ProductDetail {
  const options = input.options ?? [{ name: 'Title', values: ['Default Title'] }];
  const variants = input.variants ?? [
    variant(`gid://example/Variant/${input.handle}`, 'Default Title', input.amount, [
      { name: 'Title', value: 'Default Title' },
    ]),
  ];

  return {
    id: `gid://example/Product/${input.handle}`,
    handle: input.handle,
    title: input.title,
    image: input.image,
    price: { amount: input.amount, currencyCode: 'USD' },
    compareAtPrice: null,
    availableForSale: true,
    description: input.description,
    descriptionHtml: `<p>${input.description}</p>`,
    images: [input.image],
    options,
    variants,
    recommendations: [],
  };
}

export const mockProducts: ProductDetail[] = [
  product({
    handle: 'example-linen-throw',
    title: 'Example Linen Throw',
    amount: '68.00',
    image: localImage(mockImages.linenThrow, 'Example linen throw on a linen ground'),
    description: 'Example product for layout. Soft throw with a simple hem.',
    options: [{ name: 'Size', values: ['Throw', 'Queen'] }],
    variants: [
      variant('gid://example/Variant/linen-throw', 'Throw', '68.00', [
        { name: 'Size', value: 'Throw' },
      ]),
      variant('gid://example/Variant/linen-queen', 'Queen', '88.00', [
        { name: 'Size', value: 'Queen' },
      ]),
    ],
  }),
  product({
    handle: 'example-stoneware-mug',
    title: 'Example Stoneware Mug',
    amount: '24.00',
    image: localImage(mockImages.stonewareMug, 'Example stoneware mug'),
    description: 'Example product for layout. Everyday mug with a quiet glaze.',
  }),
  product({
    handle: 'example-cedar-tray',
    title: 'Example Cedar Tray',
    amount: '42.00',
    image: localImage(mockImages.cedarTray, 'Example cedar tray'),
    description: 'Example product for layout. Low tray for a table or shelf.',
  }),
  product({
    handle: 'example-wool-scarf',
    title: 'Example Wool Scarf',
    amount: '54.00',
    image: localImage(mockImages.woolScarf, 'Example wool scarf'),
    description: 'Example product for layout. Long scarf in a warm neutral.',
    options: [{ name: 'Color', values: ['Sand', 'Espresso'] }],
    variants: [
      variant('gid://example/Variant/scarf-sand', 'Sand', '54.00', [
        { name: 'Color', value: 'Sand' },
      ]),
      variant('gid://example/Variant/scarf-espresso', 'Espresso', '54.00', [
        { name: 'Color', value: 'Espresso' },
      ]),
    ],
  }),
  product({
    handle: 'example-brass-candlestick',
    title: 'Example Brass Candlestick',
    amount: '36.00',
    image: localImage(mockImages.brassCandlestick, 'Example brass candlestick'),
    description: 'Example product for layout. Slim candlestick with a round base.',
  }),
  product({
    handle: 'example-cotton-tote',
    title: 'Example Cotton Tote',
    amount: '28.00',
    image: localImage(mockImages.cottonTote, 'Example cotton tote'),
    description: 'Example product for layout. Unprinted tote with long handles.',
  }),
  product({
    handle: 'example-glass-carafe',
    title: 'Example Glass Carafe',
    amount: '32.00',
    image: localImage(mockImages.glassCarafe, 'Example glass carafe'),
    description: 'Example product for layout. Clear carafe for the table.',
  }),
  product({
    handle: 'example-oak-board',
    title: 'Example Oak Board',
    amount: '46.00',
    image: localImage(mockImages.oakBoard, 'Example oak board'),
    description: 'Example product for layout. Serving board with a simple edge.',
  }),
];

function cards(handles: string[]): ProductCardModel[] {
  return handles
    .map((handle) => mockProducts.find((item) => item.handle === handle))
    .filter((item): item is ProductDetail => Boolean(item))
    .map((item) => ({
      id: item.id,
      handle: item.handle,
      title: item.title,
      image: item.image,
      price: item.price,
      compareAtPrice: item.compareAtPrice,
      availableForSale: item.availableForSale,
    }));
}

const EMPTY_PAGE = { hasNextPage: false, endCursor: null };

export const mockCollections: CollectionDetail[] = [
  {
    id: 'gid://example/Collection/example-home',
    handle: 'example-home',
    title: 'Example Home',
    description: 'Example collection for layout.',
    image: localImage(mockImages.home, 'Example home collection'),
    products: cards([
      'example-linen-throw',
      'example-cedar-tray',
      'example-brass-candlestick',
    ]),
    filters: [],
    pageInfo: EMPTY_PAGE,
  },
  {
    id: 'gid://example/Collection/example-table',
    handle: 'example-table',
    title: 'Example Table',
    description: 'Example collection for layout.',
    image: localImage(mockImages.table, 'Example table collection'),
    products: cards([
      'example-stoneware-mug',
      'example-glass-carafe',
      'example-oak-board',
    ]),
    filters: [],
    pageInfo: EMPTY_PAGE,
  },
  {
    id: 'gid://example/Collection/example-wear',
    handle: 'example-wear',
    title: 'Example Wear',
    description: 'Example collection for layout.',
    image: localImage(mockImages.wear, 'Example wear collection'),
    products: cards(['example-wool-scarf', 'example-cotton-tote']),
    filters: [],
    pageInfo: EMPTY_PAGE,
  },
  {
    id: 'gid://example/Collection/example-winter',
    handle: 'example-winter',
    title: 'Example Winter',
    description: 'Example seasonal collection for layout.',
    image: localImage(mockImages.winter, 'Example winter collection'),
    products: cards([
      'example-linen-throw',
      'example-wool-scarf',
      'example-brass-candlestick',
    ]),
    filters: [],
    pageInfo: EMPTY_PAGE,
  },
  {
    id: 'gid://example/Collection/example-valentines',
    handle: 'example-valentines',
    title: "Example Valentine's",
    description: 'Example seasonal collection for layout.',
    image: localImage(mockImages.valentines, "Example Valentine's collection"),
    products: cards([
      'example-stoneware-mug',
      'example-cedar-tray',
      'example-glass-carafe',
    ]),
    filters: [],
    pageInfo: EMPTY_PAGE,
  },
];
