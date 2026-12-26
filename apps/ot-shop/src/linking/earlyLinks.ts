export type EarlyLinkBuffer = {
  receive: (url: string | null | undefined) => void;
  markReady: (replay: (url: string) => void) => void;
  pending: () => string[];
};

export function createEarlyLinkBuffer(): EarlyLinkBuffer {
  const queued: string[] = [];
  let ready = false;

  return {
    receive(url) {
      if (!url) {
        return;
      }
      if (ready) {
        return;
      }
      if (!queued.includes(url)) {
        queued.push(url);
      }
    },
    markReady(nextReplay) {
      ready = true;
      const urls = queued.splice(0, queued.length);
      for (const url of urls) {
        nextReplay(url);
      }
    },
    pending() {
      return [...queued];
    },
  };
}

export function hrefReached(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function nextDeepLinkHref(
  url: string | null | undefined,
  pathname: string,
  handled: Set<string>,
): string | null {
  if (!url || handled.has(url)) {
    return null;
  }
  const href = routeFromDeepLink(url);
  if (!href || hrefReached(pathname, href)) {
    return null;
  }
  return href;
}

export function markDeepLinkHandled(
  url: string | null | undefined,
  pathname: string,
  handled: Set<string>,
): boolean {
  if (!url) {
    return false;
  }
  const href = routeFromDeepLink(url);
  if (!href || !hrefReached(pathname, href)) {
    return false;
  }
  handled.add(url);
  return true;
}

export function routeFromDeepLink(url: string): string | null {
  try {
    const parsed = new URL(url);
    const host = (parsed.hostname || parsed.host || '').toLowerCase();
    const path = parsed.pathname.replace(/^\/+/, '');
    if (host === 'product' || host === 'collection' || host === 'seasonal') {
      return path ? `/${host}/${path}` : `/${host}`;
    }
    if (
      path.startsWith('product/') ||
      path.startsWith('collection/') ||
      path === 'seasonal'
    ) {
      return `/${path}`;
    }
    return null;
  } catch {
    return null;
  }
}

const earlyLinks = createEarlyLinkBuffer();

export function bufferEarlyLink(url: string | null | undefined): void {
  earlyLinks.receive(url);
}

export function replayEarlyLinks(replay: (url: string) => void): void {
  earlyLinks.markReady(replay);
}
