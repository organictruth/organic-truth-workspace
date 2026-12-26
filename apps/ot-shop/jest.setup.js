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
