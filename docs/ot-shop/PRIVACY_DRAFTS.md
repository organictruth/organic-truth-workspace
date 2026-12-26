# Privacy and Data safety drafts

These drafts match the current app. Complete App Store Connect and Play Console forms from them before submission. They are not the published labels.

## Apple privacy nutrition labels

| Data | Collected? | Linked to identity? | Used for tracking? | Purpose |
| --- | --- | --- | --- | --- |
| Contact info | Yes, at checkout and account | Yes | No | Fulfillment, account |
| Payment info | Yes, via Shopify checkout | Yes | No | Purchase |
| Product interaction | Yes, bag, wishlist, browse | Optional | No | App functionality |
| Search history | Local only | No | No | App functionality |
| Crash data | Only if `EXPO_PUBLIC_SENTRY_DSN` is set | No | No | Diagnostics |
| Push token | Yes, after the shopper allows notifications and signs in | Yes | No | Order, drop, and seasonal notes |
| Device ID for ads | No | n/a | No | n/a |
| Precise location | No | n/a | No | n/a |
| Camera | Yes, barcode scan only | No | No | Product lookup |
| Photos | No | n/a | No | n/a |

Tracking: the app does not track across apps or websites. No ATT prompt.

## Google Play Data safety

| Data | Collected? | Shared? | Purpose |
| --- | --- | --- | --- |
| Name, email, address, phone | Yes, account and checkout | Shopify as processor | Account, fulfillment |
| Payment info | Yes, Shopify checkout | Shopify and payment processors | Purchase |
| Purchase history | Yes | Shopify | Orders, support |
| App interactions | Yes, bag, wishlist, browse | No ads sharing | App functionality |
| Crash logs | Only if Sentry is enabled | Sentry | Diagnostics |
| Device or other IDs | Push token after permission | Shopify customer metafield `organic_truth.push_token` | Notifications |
| Photos / camera | Camera for barcode scan only | No | Product lookup |
| Location | No | No | n/a |
| Advertising ID | No | No | n/a |

Account deletion: signed-in Account records a deletion request, clears local data, and signs out. Staff complete Shopify erasure. The web deletion path is the privacy policy at `https://organictruth.shop/policies/privacy-policy`.
