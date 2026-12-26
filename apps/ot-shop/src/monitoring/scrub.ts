const SENSITIVE = /(token|authorization|password|email|phone|address)/i;

type ScrubbableEvent = {
  user?: {
    id?: string | number;
    email?: string;
    username?: string;
    ip_address?: string;
  };
  request?: {
    headers?: Record<string, string>;
  };
};

export function scrubSentryEvent<T extends ScrubbableEvent>(event: T): T {
  const next = { ...event };
  if (next.user) {
    next.user = {
      ...next.user,
      id: undefined,
      email: undefined,
      username: undefined,
      ip_address: undefined,
    };
  }
  if (next.request?.headers) {
    const headers = { ...next.request.headers };
    for (const key of Object.keys(headers)) {
      if (SENSITIVE.test(key)) {
        headers[key] = '[redacted]';
      }
    }
    next.request = { ...next.request, headers };
  }
  return next;
}
