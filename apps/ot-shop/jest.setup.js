jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async () => null),
  setItemAsync: jest.fn(async () => undefined),
  deleteItemAsync: jest.fn(async () => undefined),
}));

jest.mock('@shopify/checkout-sheet-kit', () => ({
  ShopifyCheckoutSheet: class {
    present() {}
    preload() {}
    addEventListener() {
      return { remove() {} };
    }
  },
  ShopifyCheckoutSheetProvider: ({ children }) => children,
  AcceleratedCheckoutButtons: () => null,
  AcceleratedCheckoutWallet: { shopPay: 'shopPay', applePay: 'applePay' },
}));
