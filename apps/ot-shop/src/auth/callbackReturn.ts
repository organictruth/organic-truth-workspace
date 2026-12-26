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

let incompleteMessage: string | null = null;
const handledCallbacks = new Set<string>();
const listeners = new Set<() => void>();

export function subscribeIncompleteSignIn(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function peekIncompleteSignInMessage(): string | null {
  return incompleteMessage;
}

export function handleAuthCallback(
  url: string | null | undefined,
  complete: () => void = () => undefined,
): { handled: boolean; message: string | null } {
  if (!isAuthCallbackUrl(url) || !url) {
    return { handled: false, message: incompleteMessage };
  }
  if (handledCallbacks.has(url)) {
    return { handled: true, message: incompleteMessage };
  }
  handledCallbacks.add(url);
  complete();
  const message = incompleteSignInMessage(authReturnExpected());
  if (message) {
    incompleteMessage = message;
    for (const listener of listeners) {
      listener();
    }
  }
  return { handled: true, message };
}

export function resetAuthCallbackState(): void {
  incompleteMessage = null;
  handledCallbacks.clear();
  authInProgress = false;
  authFinishedAt = 0;
}
