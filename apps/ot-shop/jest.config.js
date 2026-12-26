module.exports = {
  preset: 'jest-expo',
  testMatch: ['**/__tests__/**/*.test.ts', '**/__tests__/**/*.test.tsx'],
  setupFiles: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  collectCoverageFrom: [
    'src/cart/quantity.ts',
    'src/checkout/acceleratedCheckout.ts',
    'src/config/env.ts',
    'src/config/identifiers.ts',
    'src/config/storefrontToken.ts',
    'src/e2e/mode.ts',
    'src/money/formatPrice.ts',
    'src/net/retry.ts',
    'src/remoteConfig/filter.ts',
    'src/remoteConfig/load.ts',
    'src/remoteConfig/parse.ts',
    'src/seasonal/resolveSeasonalTab.ts',
    'src/storefront/catalogBrowse.ts',
    'src/storefront/channelFilter.ts',
    'src/storefront/mapper.ts',
    'src/theme/contrast.ts',
  ],
  coverageThreshold: {
    global: {
      branches: 60,
      functions: 75,
      lines: 70,
      statements: 70,
    },
  },
};
