jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('react-native-launch-arguments', () => ({
  LaunchArguments: {
    value: () => ({}),
  },
}));

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async () => null),
  setItemAsync: jest.fn(async () => undefined),
  deleteItemAsync: jest.fn(async () => undefined),
}));

jest.mock('@sentry/react-native', () => ({
  captureException: jest.fn(),
}));

jest.mock('expo-notifications', () => ({
  AndroidImportance: { DEFAULT: 3 },
  setNotificationChannelAsync: jest.fn(async () => null),
  getPermissionsAsync: jest.fn(async () => ({ status: 'undetermined' })),
  requestPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
  getExpoPushTokenAsync: jest.fn(async () => ({ data: 'ExponentPushToken[test]' })),
  addNotificationResponseReceivedListener: jest.fn(() => ({ remove() {} })),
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
