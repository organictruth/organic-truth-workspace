const CONTENT_HOSTS = new Set(['product', 'collection', 'seasonal']);

export function isShopperDeepLink(url: string | null | undefined): boolean {
  if (!url) {
    return false;
  }

  try {
    const parsed = new URL(url);
    const host = (parsed.hostname || parsed.host || '').toLowerCase();
    if (CONTENT_HOSTS.has(host)) {
      return true;
    }
    const path = parsed.pathname.replace(/^\/+/, '').toLowerCase();
    const first = path.split('/')[0] ?? '';
    return CONTENT_HOSTS.has(first);
  } catch {
    return /(?:^|[/:])(product|collection|seasonal)(?:\/|$)/i.test(url);
  }
}
