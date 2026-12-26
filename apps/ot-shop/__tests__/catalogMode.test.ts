import { isMockCatalogMode, isProductionBuild } from '@/config/env';

describe('catalog mode', () => {
  it('never enables mock catalog in a production build', () => {
    if (isProductionBuild()) {
      expect(isMockCatalogMode()).toBe(false);
    } else {
      expect(typeof isMockCatalogMode()).toBe('boolean');
    }
  });
});
