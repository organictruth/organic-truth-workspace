import {
  collectionSortVariables,
  descriptionBlocks,
  findVariantForOptions,
  htmlToPlainText,
  optionValueAvailable,
  parseFilterInput,
  rememberSearch,
  resultsLookRelevant,
  searchSortVariables,
  selectedFilterInputs,
  variantMatchesCode,
} from '@/storefront/catalogBrowse';

describe('catalog browse helpers', () => {
  it('maps collection and search sort choices to Storefront keys', () => {
    expect(collectionSortVariables('featured')).toEqual({
      sortKey: 'COLLECTION_DEFAULT',
      reverse: false,
    });
    expect(collectionSortVariables('price-desc')).toEqual({
      sortKey: 'PRICE',
      reverse: true,
    });
    expect(collectionSortVariables('newest')).toEqual({
      sortKey: 'CREATED',
      reverse: true,
    });
    expect(searchSortVariables('relevance')).toEqual({
      sortKey: 'RELEVANCE',
      reverse: false,
    });
    expect(searchSortVariables('price-asc')).toEqual({
      sortKey: 'PRICE',
      reverse: false,
    });
  });

  it('parses Storefront filter input JSON and ignores invalid values', () => {
    expect(
      parseFilterInput(
        '{"productMetafield":{"namespace":"custom","key":"product_type_filter","value":"Bath & Body"}}',
      ),
    ).toEqual({
      productMetafield: {
        namespace: 'custom',
        key: 'product_type_filter',
        value: 'Bath & Body',
      },
    });
    expect(parseFilterInput('not-json')).toBeNull();
    expect(
      selectedFilterInputs(
        ['a'],
        [
          { id: 'a', input: '{"available":true}' },
          { id: 'b', input: '{"available":false}' },
        ],
      ),
    ).toEqual([{ available: true }]);
  });

  it('matches a scanned code to a variant barcode or SKU', () => {
    expect(
      variantMatchesCode(
        { barcode: '00850031326705', sku: 'H9-60BW-10B8' },
        '00850031326705',
      ),
    ).toBe(true);
    expect(
      variantMatchesCode(
        { barcode: '00850031326705', sku: 'H9-60BW-10B8' },
        'h9-60bw-10b8',
      ),
    ).toBe(true);
    expect(variantMatchesCode({ barcode: null, sku: 'ABC' }, 'zzz')).toBe(false);
  });

  it('renders description HTML as readable blocks', () => {
    expect(htmlToPlainText('<p>Soft throw</p><p>Simple hem</p>')).toBe(
      'Soft throw\n\nSimple hem',
    );
    expect(descriptionBlocks('<p>Soft throw</p>', 'fallback')).toEqual(['Soft throw']);
    expect(descriptionBlocks('', 'Plain description')).toEqual(['Plain description']);
  });

  it('treats unrelated Storefront hits as irrelevant to the typed query', () => {
    expect(
      resultsLookRelevant('soap', [
        { title: 'Coffee Cold-Process Soap Bar', handle: 'coffee-cold-process-soap-bar' },
      ]),
    ).toBe(true);
    expect(
      resultsLookRelevant('xyzzyqqq', [
        { title: 'Silky Button-Up Top and Pants Pajama Set', handle: 'silky-set' },
      ]),
    ).toBe(false);
  });

  it('keeps recent searches unique and capped', () => {
    expect(rememberSearch(['soap', 'linen'], 'Soap')).toEqual(['Soap', 'linen']);
    expect(rememberSearch(['a', 'b', 'c'], 'd', 3)).toEqual(['d', 'a', 'b']);
  });

  it('finds variants and sold-out option values', () => {
    const variants = [
      {
        availableForSale: true,
        selectedOptions: [
          { name: 'Color', value: 'Sand' },
          { name: 'Size', value: 'M' },
        ],
      },
      {
        availableForSale: false,
        selectedOptions: [
          { name: 'Color', value: 'Sand' },
          { name: 'Size', value: 'L' },
        ],
      },
    ];
    expect(
      findVariantForOptions(variants, { Color: 'Sand', Size: 'M' })?.selectedOptions,
    ).toEqual([
      { name: 'Color', value: 'Sand' },
      { name: 'Size', value: 'M' },
    ]);
    expect(optionValueAvailable(variants, 'Size', 'L', { Color: 'Sand' })).toBe(false);
    expect(optionValueAvailable(variants, 'Size', 'M', { Color: 'Sand' })).toBe(true);
  });
});
