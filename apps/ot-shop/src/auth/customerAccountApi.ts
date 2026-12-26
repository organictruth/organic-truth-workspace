import { discoverCustomerAccount } from '@/auth/customerAccountConfig';
import {
  loadCustomerSession,
  saveCustomerSession,
  sessionIsExpired,
  type StoredCustomerSession,
} from '@/auth/sessionStore';
import { env } from '@/config/env';
import { isRetryableStatus, withRetry } from '@/net/retry';

type TokenResponse = {
  access_token?: string;
  refresh_token?: string;
  id_token?: string;
  expires_in?: number;
};

export async function exchangeAuthorizationCode(input: {
  code: string;
  codeVerifier: string;
  redirectUri: string;
}): Promise<TokenResponse> {
  const discovery = await discoverCustomerAccount();
  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    client_id: env.customerAccountClientId,
    redirect_uri: input.redirectUri,
    code: input.code,
    code_verifier: input.codeVerifier,
  });
  const response = await fetch(discovery.openId.token_endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'User-Agent': 'OrganicTruthShop/1.0',
    },
    body: body.toString(),
  });
  if (!response.ok) {
    throw new Error(`Customer Account token exchange failed (${response.status})`);
  }
  return (await response.json()) as TokenResponse;
}

export async function refreshCustomerSession(
  session: StoredCustomerSession,
): Promise<StoredCustomerSession> {
  if (!session.refreshToken) {
    throw new Error('Customer Account session expired');
  }
  const discovery = await discoverCustomerAccount();
  const body = new URLSearchParams({
    grant_type: 'refresh_token',
    client_id: env.customerAccountClientId,
    refresh_token: session.refreshToken,
  });
  const response = await fetch(discovery.openId.token_endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'User-Agent': 'OrganicTruthShop/1.0',
    },
    body: body.toString(),
  });
  if (!response.ok) {
    throw new Error(`Customer Account refresh failed (${response.status})`);
  }
  const token = (await response.json()) as TokenResponse;
  if (!token.access_token || !token.id_token || !token.expires_in) {
    throw new Error('Customer Account refresh returned an incomplete token');
  }
  const next: StoredCustomerSession = {
    ...session,
    accessToken: token.access_token,
    refreshToken: token.refresh_token ?? session.refreshToken,
    idToken: token.id_token,
    expiresAt: Date.now() + token.expires_in * 1000,
  };
  await saveCustomerSession(next);
  return next;
}

export async function getValidCustomerSession(): Promise<StoredCustomerSession | null> {
  const session = await loadCustomerSession();
  if (!session) {
    return null;
  }
  if (!sessionIsExpired(session)) {
    return session;
  }
  try {
    return await refreshCustomerSession(session);
  } catch {
    return null;
  }
}

export async function customerAccountFetch<T>(
  query: string,
  variables?: Record<string, unknown>,
): Promise<T> {
  const session = await getValidCustomerSession();
  if (!session) {
    throw new Error('Sign in to continue');
  }
  const discovery = await discoverCustomerAccount();
  const response = await withRetry(async () => {
    const next = await fetch(discovery.api.graphql_api, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: session.accessToken,
      },
      body: JSON.stringify({ query, variables }),
    });
    if (!next.ok && isRetryableStatus(next.status)) {
      throw new Error(`Customer Account request failed (${next.status})`);
    }
    return next;
  });
  if (!response.ok) {
    throw new Error(`Customer Account request failed (${response.status})`);
  }
  const payload = (await response.json()) as {
    data?: T;
    errors?: { message: string }[];
  };
  if (payload.errors?.length) {
    throw new Error(payload.errors[0]?.message ?? 'Customer Account request failed');
  }
  if (!payload.data) {
    throw new Error('Customer Account request returned no data');
  }
  return payload.data;
}
