# Push delivery without a paid backend

The app registers an Expo push token after the shopper accepts the soft pre-prompt. Expo's push service is free. No paid sender is required.

## Where the token lives

- Guests: the token stays on the device.
- Signed-in customers: the app writes `organic_truth.push_token` on that customer, if the metafield definition allows Customer Account API writes.

The Customer Account API can read only the signed-in customer's metafield. It cannot list every customer's token.

## Free sender options

| Option | How it works | Trade-off |
| --- | --- | --- |
| Expo push tool | Paste one token into Expo's free push notification tool | Fine for a test send. Not a campaign workflow. |
| Local script | A merchant laptop reads tokens with an Admin API token and posts to `https://exp.host/--/api/v2/push/send` | Free, but the Admin token must stay off the app and off git. |
| GitHub Actions manual workflow | A maintainer runs a workflow that reads tokens and calls Expo | Free within GitHub's included minutes. Still needs an Admin token secret. |

Do not stand up a paid notification service for this milestone.

## Preference handling

Order updates, drops/early access, and seasonal notes are stored on the device. A sender should honor those preferences when the payload includes a category. The app does not request notification permission on first launch.
