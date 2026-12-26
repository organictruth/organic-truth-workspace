import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';

import {
  CUSTOMER_ACCOUNT_REDIRECT_URI,
  CUSTOMER_ACCOUNT_SCOPES,
  discoverCustomerAccount,
  logoutCustomerAccount,
} from '@/auth/customerAccountConfig';
import {
  customerAccountFetch,
  exchangeAuthorizationCode,
  getValidCustomerSession,
} from '@/auth/customerAccountApi';
import {
  clearCustomerSession,
  loadCustomerSession,
  saveCustomerSession,
  type StoredCustomerSession,
} from '@/auth/sessionStore';
import type { CustomerAccountAuth, CustomerSession } from '@/auth/types';
import { markAuthSessionFinished, markAuthSessionStarted } from '@/auth/callbackReturn';
import { env } from '@/config/env';

WebBrowser.maybeCompleteAuthSession();

const CUSTOMER_QUERY = /* GraphQL */ `
  query CustomerIdentity {
    customer {
      id
      displayName
      emailAddress {
        emailAddress
      }
    }
  }
`;

function toPublicSession(session: StoredCustomerSession): CustomerSession {
  return {
    customerId: session.customerId,
    email: session.email,
    accessToken: session.accessToken,
  };
}

async function completeSignIn(): Promise<CustomerSession | null> {
  if (!env.customerAccountClientId) {
    throw new Error('Customer Account client ID is not configured');
  }
  const discovery = await discoverCustomerAccount();
  const redirectUri = CUSTOMER_ACCOUNT_REDIRECT_URI;
  const request = new AuthSession.AuthRequest({
    clientId: env.customerAccountClientId,
    scopes: [...CUSTOMER_ACCOUNT_SCOPES],
    redirectUri,
    usePKCE: true,
    responseType: AuthSession.ResponseType.Code,
  });
  markAuthSessionStarted();
  let result: AuthSession.AuthSessionResult;
  try {
    result = await request.promptAsync({
      authorizationEndpoint: discovery.openId.authorization_endpoint,
    });
  } finally {
    markAuthSessionFinished();
  }
  if (result.type !== 'success' || !result.params.code || !request.codeVerifier) {
    return null;
  }
  const token = await exchangeAuthorizationCode({
    code: result.params.code,
    codeVerifier: request.codeVerifier,
    redirectUri,
  });
  if (!token.access_token || !token.id_token || !token.expires_in) {
    throw new Error('Customer Account sign-in returned an incomplete token');
  }
  const provisional: StoredCustomerSession = {
    accessToken: token.access_token,
    refreshToken: token.refresh_token ?? null,
    idToken: token.id_token,
    expiresAt: Date.now() + token.expires_in * 1000,
    customerId: '',
    email: '',
  };
  await saveCustomerSession(provisional);
  const data = await customerAccountFetch<{
    customer: {
      id: string;
      emailAddress?: { emailAddress?: string | null } | null;
    };
  }>(CUSTOMER_QUERY);
  const session: StoredCustomerSession = {
    ...provisional,
    customerId: data.customer.id,
    email: data.customer.emailAddress?.emailAddress ?? '',
  };
  await saveCustomerSession(session);
  return toPublicSession(session);
}

export function createCustomerAccountAuth(): CustomerAccountAuth {
  return {
    async getSession() {
      const session = await getValidCustomerSession();
      return session ? toPublicSession(session) : null;
    },
    signIn: completeSignIn,
    createAccount: completeSignIn,
    async signOut() {
      const session = await loadCustomerSession();
      if (session?.idToken) {
        await logoutCustomerAccount(session.idToken);
      }
      await clearCustomerSession();
    },
  };
}
