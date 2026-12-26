import * as Sentry from '@sentry/react-native';

export function reportQuietly(error: unknown, context: string): void {
  if (__DEV__) {
    console.warn(context, error);
  }
  if (process.env.EXPO_PUBLIC_SENTRY_DSN?.trim()) {
    Sentry.captureException(error, { tags: { context } });
  }
}
