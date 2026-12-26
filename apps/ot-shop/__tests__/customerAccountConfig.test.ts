import {
  CUSTOMER_ACCOUNT_REDIRECT_URI,
  CUSTOMER_ACCOUNT_SCHEME,
  getCustomerAccountApiDiscoveryUrl,
  getOpenIdDiscoveryUrl,
} from '@/auth/customerAccountConfig';

describe('Customer Account config', () => {
  it('uses the Shopify mobile shop scheme and discovery URLs', () => {
    expect(CUSTOMER_ACCOUNT_SCHEME).toBe('shop.81841127734.app');
    expect(CUSTOMER_ACCOUNT_REDIRECT_URI).toBe('shop.81841127734.app://callback');
    expect(getOpenIdDiscoveryUrl()).toBe(
      'https://165e83-2.myshopify.com/.well-known/openid-configuration',
    );
    expect(getCustomerAccountApiDiscoveryUrl()).toBe(
      'https://165e83-2.myshopify.com/.well-known/customer-account-api',
    );
  });
});
