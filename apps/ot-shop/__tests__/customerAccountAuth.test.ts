import {
  exchangeAuthorizationCode,
  refreshCustomerSession,
} from '@/auth/customerAccountApi';
import { logoutCustomerAccount } from '@/auth/customerAccountConfig';
import { sessionIsExpired, type StoredCustomerSession } from '@/auth/sessionStore';
import { mergeWishlistRecords } from '@/wishlist/wishlistSync';

const session: StoredCustomerSession = {
  accessToken: 'access',
  refreshToken: 'refresh',
  idToken: 'id-token',
  expiresAt: Date.now() - 1000,
  customerId: 'gid://shopify/Customer/1',
  email: 'shopper@example.com',
};

describe('Customer Account auth helpers', () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
  });

  it('treats an expired session as expired', () => {
    expect(sessionIsExpired(session, Date.now())).toBe(true);
    expect(
      sessionIsExpired({ ...session, expiresAt: Date.now() + 120_000 }, Date.now()),
    ).toBe(false);
  });

  it('exchanges an authorization code against the discovered token endpoint', async () => {
    fetchMock
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          authorization_endpoint: 'https://example.com/authorize',
          token_endpoint: 'https://example.com/token',
          end_session_endpoint: 'https://example.com/logout',
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ graphql_api: 'https://example.com/graphql' }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          access_token: 'new-access',
          id_token: 'new-id',
          expires_in: 3600,
          refresh_token: 'new-refresh',
        }),
      });

    const token = await exchangeAuthorizationCode({
      code: 'abc',
      codeVerifier: 'verifier',
      redirectUri: 'shop.81841127734.app://callback',
    });
    expect(token.access_token).toBe('new-access');
    expect(fetchMock.mock.calls[2]?.[0]).toBe('https://example.com/token');
  });

  it('refreshes an expired session when a refresh token is present', async () => {
    fetchMock
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          token_endpoint: 'https://example.com/token',
          end_session_endpoint: 'https://example.com/logout',
          authorization_endpoint: 'https://example.com/authorize',
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ graphql_api: 'https://example.com/graphql' }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          access_token: 'refreshed',
          id_token: 'refreshed-id',
          expires_in: 1800,
        }),
      });

    const next = await refreshCustomerSession(session);
    expect(next.accessToken).toBe('refreshed');
    expect(next.refreshToken).toBe('refresh');
  });

  it('signs out through the mobile logout endpoint and expects 200', async () => {
    fetchMock
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          token_endpoint: 'https://example.com/token',
          end_session_endpoint: 'https://example.com/logout',
          authorization_endpoint: 'https://example.com/authorize',
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ graphql_api: 'https://example.com/graphql' }),
      })
      .mockResolvedValueOnce({ ok: true, status: 200 });

    await expect(logoutCustomerAccount('id-token')).resolves.toBeUndefined();
    expect(String(fetchMock.mock.calls[2]?.[0])).toContain('id_token_hint=id-token');
  });

  it('merges guest and remote wishlist records without duplicates', () => {
    expect(
      mergeWishlistRecords(
        [{ id: '1', handle: 'soap' }],
        [
          { id: '1', handle: 'soap' },
          { id: '2', handle: 'dress' },
        ],
      ),
    ).toEqual([
      { id: '1', handle: 'soap' },
      { id: '2', handle: 'dress' },
    ]);
  });
});
