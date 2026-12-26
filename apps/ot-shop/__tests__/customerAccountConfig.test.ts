import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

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

  it('does not hard-code a customer account host', () => {
    const authDir = resolve(__dirname, '../src/auth');
    const sources = readdirSync(authDir)
      .filter((name) => name.endsWith('.ts'))
      .map((name) => readFileSync(resolve(authDir, name), 'utf8'))
      .join('\n');

    expect(sources).toContain('/.well-known/openid-configuration');
    expect(sources).toContain('authorization_endpoint');
    expect(sources).not.toMatch(/account\.organictruth\.shop/);
    expect(sources).not.toMatch(/organictruthllc/);
    expect(sources).not.toMatch(/https:\/\/[^'"`\s]+\/authentication/);
  });
});
