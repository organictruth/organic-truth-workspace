import * as Sentry from '@sentry/react-native';

import { scrubSentryEvent } from '@/monitoring/scrub';

export { scrubSentryEvent };

export function initSentry(): void {
  const dsn = process.env.EXPO_PUBLIC_SENTRY_DSN?.trim();
  if (!dsn) {
    return;
  }
  Sentry.init({
    dsn,
    sendDefaultPii: false,
    tracesSampleRate: 0,
    beforeSend: (event) =>
      scrubSentryEvent(event as Parameters<typeof scrubSentryEvent>[0]) as typeof event,
  });
}
