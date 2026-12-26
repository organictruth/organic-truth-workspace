export const INCOMPLETE_SIGN_IN_MESSAGE = "Sign-in didn't complete, try again";

let authInProgress = false;
let authFinishedAt = 0;

export function markAuthSessionStarted(): void {
  authInProgress = true;
}

export function markAuthSessionFinished(): void {
  authInProgress = false;
  authFinishedAt = Date.now();
}

export function authSessionPending(): boolean {
  return authInProgress;
}

export function authReturnExpected(now = Date.now()): boolean {
  return authInProgress || (authFinishedAt > 0 && now - authFinishedAt < 15000);
}

export function isAuthCallbackUrl(url: string | null | undefined): boolean {
  if (!url) {
    return false;
  }
  try {
    const parsed = new URL(url);
    const host = (parsed.hostname || parsed.host || '').toLowerCase();
    const path = parsed.pathname.replace(/^\/+/, '').toLowerCase();
    return host === 'callback' || path === 'callback' || path.startsWith('callback?');
  } catch {
    return /(?:^|[/:])callback(?:[/?#]|$)/i.test(url);
  }
}

export function callbackHref(path: string): string | null {
  const normalized = path.trim();
  if (
    normalized === 'callback' ||
    normalized === '/callback' ||
    normalized.includes('://callback') ||
    normalized.startsWith('/callback?') ||
    normalized.startsWith('callback?')
  ) {
    return '/callback';
  }
  return null;
}

export function incompleteSignInMessage(pending: boolean): string | null {
  return pending ? null : INCOMPLETE_SIGN_IN_MESSAGE;
}
