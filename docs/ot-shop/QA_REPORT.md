# QA report

| Field | Value |
| --- | --- |
| Date | 26 Dec 2026 |
| Build / commit | Week 6 branch `cursor/ot-shop-week6-1bbf` |
| Tester | Cloud agent, web and live Storefront |
| Devices | Web in this environment. The Mac iPhone 17 simulator run of `0.6.1` passed 15 of 18 Maestro flows. |
| Catalog mode | live |
| Result | hold |

## Critical flows

| Flow | Result | Notes |
| --- | --- | --- |
| Browse Shop | pass | Live Storefront home returned collections and new arrivals. Web Shop at 390px and 1280px showed the Winter hero, collections, and product rails. |
| Search | pass | Live search and predictive search for `soap` returned soap products. |
| Product detail | pass | Live product `plaid-long-sleeve-shirt-top-two-piece-shift-pants-pajama-set` returned an image and a variant. |
| Add to bag | pass | Web PDP added Pink Grapefruit Citrus Soap Bar Duo and Bag showed quantity 1. Live `cartCreate` also returned a checkout URL. No order was placed. The 26 Dec simulator run showed a SecureStore entitlement error on unsigned Release Bag. `0.6.1` keeps the bag usable and hides that native error. |
| Checkout handoff | pass | Checkout URL was present. Payment was not completed. |
| Sign in | hold | Hosted Customer Account login needs a development build and a test customer. See `MANUAL_AUTH_TEST.md`. |
| Orders | hold | Signed-in orders need the same test customer. |
| Wishlist | pass | Local save is covered by Maestro. Live metafield definitions `organic_truth.wishlist` (`json`) and `organic_truth.push_token` (`single_line_text_field`) exist with Customer Account `READ_WRITE`. A signed-in write was not run here. |

## Live remote config

Admin read of `app_remote_config` / `current` on 26 Dec 2026:

| Field | Live value |
| --- | --- |
| `title` | Winter |
| `start` | 2026-11-01 |
| `end` | 2027-01-10 |
| `audience` | all |
| `collection_handle` | empty |
| `hero` | empty |
| `payload` | empty |

On 25 Dec 2026 at 9:19 PM ET, Storefront `2026-10` read `metaobject(handle:{type:"app_remote_config", handle:"current"})` with the Headless channel public Storefront token and returned that entry: audience `all`, start `2026-11-01`, end `2027-01-10`, title `Winter`. Production builds must set `EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN`. A production EAS build fails if that value is missing. Development warns and can still use tokenless catalog reads. Tokenless Storefront reads of the metaobject are denied with `unauthenticated_read_metaobjects`.

The app falls back to the bundled document when a metaobject read fails. Missing or empty live fields also fall back field by field. If the live window does not cover today in America/Detroit, the bundled schedule is used, so 11 Jan 2027 shows Valentine's even if the live entry still says Winter.

Bundled live fallbacks `gifts-under-50` and `gifts-under-25` both resolved to a product on the live store.

No customer currently has the `app-early-access` tag. The gate treats a missing tag as no early access.

## Performance

Measured 26 Dec 2026 in this environment:

| Measure | Result |
| --- | --- |
| Live Storefront home query | 188 ms |
| Web export | 13 MB total. Largest JS chunk `_layout` 2.66 MB, `entry` 1.15 MB |
| iPhone 17 simulator cold start, `0.6.1` | Shop drawn 1,223 ms median. Hero text 1,573 ms. Hero photo fully drawn 2,580 ms (1,947 / 2,588 / 2,580). |

## Release gate

See [`RELEASE_GATE.md`](./RELEASE_GATE.md). Device QA, store metadata, and crash-free session rate remain open.

## Issues

| Severity | Screen | What happened | Repro |
| --- | --- | --- | --- |
| resolved | Remote config | Headless public Storefront token read `app_remote_config` / `current` on Storefront `2026-10` at 9:19 PM ET on 25 Dec 2026 and returned Winter, `2026-11-01` to `2027-01-10`, audience `all`. Tokenless reads are denied. Production builds must set `EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN`. | Storefront query with the Headless public token |
| medium | Seasonal | Live entry omits `collection_handle` and `hero`. The app uses bundled Winter collection and hero copy. | Admin entry `current` |
| low | Devices | iPhone, iPad, VoiceOver, TalkBack, and Dynamic Type device passes were not run here. | Attach a device and run Maestro plus the release gate. |

## Sign-off

Matthew: hold until a device pass.
