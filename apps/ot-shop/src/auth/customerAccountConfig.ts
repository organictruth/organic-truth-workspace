import * as AuthSession from 'expo-auth-session';

import { env, SHOPIFY_SHOP_ID, SHOPIFY_STORE_DOMAIN } from '@/config/env';

export const CUSTOMER_ACCOUNT_SCHEME = `shop.${SHOPIFY_SHOP_ID}.app`;
export const CUSTOMER_ACCOUNT_REDIRECT_URI = `${CUSTOMER_ACCOUNT_SCHEME}://callback`;
export const CUSTOMER_ACCOUNT_SCOPES = [
  'openid',
  'email',
  'customer-account-api:full',
] as const;

export type OpenIdConfiguration = {
  issuer: string;
  authorization_endpoint: string;
  token_endpoint: string;
  end_session_endpoint: string;
  jwks_uri: string;
};

export type CustomerAccountApiConfiguration = {
  graphql_api: string;
  mcp_api?: string;
};

export type CustomerAccountDiscovery = {
  openId: OpenIdConfiguration;
  api: CustomerAccountApiConfiguration;
};

function storefrontOrigin(): string {
  return `https://${env.storeDomain || SHOPIFY_STORE_DOMAIN}`;
}

export function getOpenIdDiscoveryUrl(): string {
  return `${storefrontOrigin()}/.well-known/openid-configuration`;
}

export function getCustomerAccountApiDiscoveryUrl(): string {
  return `${storefrontOrigin()}/.well-known/customer-account-api`;
}

export function getCustomerAccountRedirectUri(): string {
  return AuthSession.makeRedirectUri({
    scheme: CUSTOMER_ACCOUNT_SCHEME,
    path: 'callback',
    native: CUSTOMER_ACCOUNT_REDIRECT_URI,
  });
}

export async function discoverCustomerAccount(): Promise<CustomerAccountDiscovery> {
  const [openIdResponse, apiResponse] = await Promise.all([
    fetch(getOpenIdDiscoveryUrl()),
    fetch(getCustomerAccountApiDiscoveryUrl()),
  ]);

  if (!openIdResponse.ok || !apiResponse.ok) {
    throw new Error('Customer Account discovery failed');
  }

  return {
    openId: (await openIdResponse.json()) as OpenIdConfiguration,
    api: (await apiResponse.json()) as CustomerAccountApiConfiguration,
  };
}

export async function logoutCustomerAccount(idTokenHint: string): Promise<void> {
  const discovery = await discoverCustomerAccount();
  const logoutUrl = new URL(discovery.openId.end_session_endpoint);
  logoutUrl.searchParams.set('id_token_hint', idTokenHint);

  const response = await fetch(logoutUrl.toString(), { method: 'GET' });
  if (response.status !== 200) {
    throw new Error(`Customer Account logout failed (${response.status})`);
  }
}
