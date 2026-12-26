const HTTP_URL = /^https?:\/\//i;
const PROTOCOL_RELATIVE = /^\/\//;
const ABSOLUTE_PATH = /^\//;
const SCHEME_URL = /^[a-z][a-z0-9+.-]*:/i;
const IMAGE_PATH = /\.(avif|gif|jpe?g|png|webp)(\?|#|$)/i;

export function looksLikeUrlOrPath(value: string): boolean {
  const text = value.trim();
  if (!text) {
    return false;
  }
  return (
    HTTP_URL.test(text) ||
    PROTOCOL_RELATIVE.test(text) ||
    ABSOLUTE_PATH.test(text) ||
    SCHEME_URL.test(text) ||
    text.includes('cdn.shopify.com/')
  );
}

export function httpImageUrl(value: string | undefined): string | undefined {
  const text = value?.trim() ?? '';
  if (!HTTP_URL.test(text)) {
    return undefined;
  }
  if (IMAGE_PATH.test(text) || text.includes('cdn.shopify.com/')) {
    return text;
  }
  return undefined;
}

export function displayText(value: string | undefined, fallback = ''): string {
  const text = value?.trim() ?? '';
  if (!text || looksLikeUrlOrPath(text)) {
    return fallback;
  }
  return text;
}

export function firstDisplayText(values: (string | undefined)[], fallback = ''): string {
  for (const value of values) {
    const text = displayText(value);
    if (text) {
      return text;
    }
  }
  return fallback;
}

export function firstHttpImageUrl(values: (string | undefined)[]): string | undefined {
  for (const value of values) {
    const url = httpImageUrl(value);
    if (url) {
      return url;
    }
  }
  return undefined;
}
