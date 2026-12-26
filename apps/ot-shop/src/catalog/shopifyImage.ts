export function shopifyImageWidth(url: string, width: number): string {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname;
    if (
      host.includes('shopify.com') ||
      host.includes('shopifycdn.com') ||
      host.endsWith('.myshopify.com')
    ) {
      parsed.searchParams.set('width', String(Math.max(1, Math.round(width))));
    }
    return parsed.toString();
  } catch {
    return url;
  }
}
