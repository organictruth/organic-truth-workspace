import {
  authReturnExpected,
  authSessionPending,
  callbackHref,
  incompleteSignInMessage,
  isAuthCallbackUrl,
  markAuthSessionFinished,
  markAuthSessionStarted,
} from '@/auth/callbackReturn';
import { redirectSystemPath } from '@/app/+native-intent';

describe('sign-in callback', () => {
  beforeEach(() => {
    markAuthSessionFinished();
  });

  it('recognizes the customer account callback and rewrites it to the callback route', () => {
    const url = 'shop.81841127734.app://callback?code=test&state=x';
    expect(isAuthCallbackUrl(url)).toBe(true);
    expect(callbackHref(url)).toBe('/callback');
    expect(redirectSystemPath({ path: url, initial: true })).toBe('/callback');
    expect(redirectSystemPath({ path: '/callback?code=test', initial: false })).toBe(
      '/callback',
    );
  });

  it('asks the shopper to try again when no sign-in is waiting', () => {
    expect(authSessionPending()).toBe(false);
    expect(incompleteSignInMessage(false)).toBe("Sign-in didn't complete, try again");
  });

  it('does not show that message while a sign-in session is waiting', () => {
    markAuthSessionStarted();
    expect(authSessionPending()).toBe(true);
    expect(authReturnExpected()).toBe(true);
    expect(incompleteSignInMessage(true)).toBeNull();
  });

  it('treats a callback just after sign-in as the auth return', () => {
    markAuthSessionStarted();
    markAuthSessionFinished();
    expect(authReturnExpected()).toBe(true);
  });
});
