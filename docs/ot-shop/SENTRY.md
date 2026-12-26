# Sentry

Crash reporting is optional and off until a DSN is set.

1. Create a free Sentry project for the Organic Truth app.
2. Put the DSN in gitignored `.env` or EAS env as `EXPO_PUBLIC_SENTRY_DSN`.
3. Leave the variable empty to keep Sentry disabled.

The app initializes Sentry only when the DSN is non-empty. `sendDefaultPii` is false. Before send, the app strips user id, email, username, and IP address, and redacts headers whose names look like tokens, authorization, passwords, email, phone, or address.

Do not commit the DSN.
