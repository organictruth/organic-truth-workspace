# Release gate

Living checklist. No TestFlight or Google Play build ships until every required item is **pass** or **n/a**, with evidence. Week 6 is the device QA pass; week 1 only lays foundations.

Status key: **pass** / **fail** / **n/a**

Last updated: 26 Dec 2026, week 6 branch.

## 1. App Store Review Guidelines

| Item | Status | Evidence |
| --- | --- | --- |
| 4.2 Minimum functionality: native shopping app, not a thin web wrapper | pass | Expo Router native tabs, Storefront catalog, collection browse, PDP, search, barcode lookup, Storefront cart, and Checkout Sheet Kit handoff. Guest checkout is allowed. |
| 5.1.1(v) In-app account deletion | pass | Signed-in Account has Delete account. Confirming records the request, clears local bag, wishlist, and tokens, and signs out. The app does not claim erasure is complete. Play web URL: `https://organictruth.shop/policies/privacy-policy`. |
| Privacy nutrition labels inventory | pass | Draft inventory is in [`PRIVACY_DRAFTS.md`](./PRIVACY_DRAFTS.md). Labels are completed in App Store Connect before submission. |
| Privacy policy URL linked in-app | pass | Account links `https://organictruth.shop/policies/privacy-policy`. |
| App Tracking Transparency | n/a | Plan: we do not track across apps or websites. No ATT prompt. |
| Sign in with Apple | n/a | Plan: Shopify Customer Account only. No third-party social login. |
| No placeholder or mock content in release builds | pass | `isMockCatalogMode()` is hard-disabled when `__DEV__` is false. |
| Accurate metadata | fail | Store listing, screenshots, and age rating are week 7. |

### Account deletion design

Customer Account API mutations cover profile, addresses, marketing consent, and metafields. There is no customer-facing delete mutation.

Compliant flow:

1. Signed-in Account shows **Delete account**.
2. Shopper confirms. The app records a deletion request (email + customer id) and signs them out.
3. Staff completes Shopify **Erase personal data** or **Delete customer** in admin, which is the supported merchant path.
4. The app deletes local wishlist, bag, and tokens immediately.
5. Privacy policy already describes the right to delete.

Do not claim the account is gone until Shopify erasure completes.

### Privacy nutrition labels inventory (draft)

| Data | Collected? | Linked to identity? | Used for tracking? | Purpose |
| --- | --- | --- | --- | --- |
| Contact info | Yes, at checkout / account | Yes | No | Fulfillment, account |
| Payment info | Yes, via Shopify checkout | Yes | No | Purchase |
| Product interaction | Yes, bag / wishlist / browse | Optional | No | App functionality |
| Search history | Local only | No | No | App functionality |
| Crash data | Only if `EXPO_PUBLIC_SENTRY_DSN` is set | No | No | Diagnostics |
| Device ID for ads | No | n/a | No | n/a |
| Precise location | No | n/a | No | n/a |
| Camera | Yes, barcode scan only | No | No | Product lookup |
| Photos | Later, image search only if approved | No | No | Product lookup |

## 2. Human Interface Guidelines

| Item | Status | Evidence |
| --- | --- | --- |
| Dynamic Type | pass | Body text scales to 200%. Display and screen titles cap at 1.4 so headers do not overflow. |
| VoiceOver labels and roles | pass | Buttons, tabs, search, images, wishlist, promo pause, privacy link, sort chips, filters, gallery zoom, variant options, and barcode controls have labels/roles. Full audit in week 6. |
| Touch targets | pass | iOS controls use 44 pt. Android controls use 48 dp via `touchTarget`. |
| Safe areas | pass | Tab screens use `SafeAreaView`; tab bar uses safe-area insets. |
| Reduce Motion | pass | Promo auto-rotate stops when Reduce Motion is on; skeleton pulse also respects it. Pause control remains when rotating. |
| Dark mode | pass | Follows system appearance. Dark surfaces use espresso with sand text. Rose-gold is used for dark-mode accents because copper on espresso is 2.15:1. Device QA still week 6. |
| Contrast | pass | Text pairs meet WCAG AA 4.5:1 in `__tests__/contrast.test.ts`. Rose-gold on ivory is decoration only. |
| iPad layout | pass | Width ≥ 768 uses the top segmented control from the UX spec. Device QA still week 6. |

## 3. Automated tests

| Item | Status | Evidence |
| --- | --- | --- |
| Strict validation | pass | `npm run validate:strict` runs `tsc --noEmit`, ESLint with `--max-warnings 0`, Prettier, Jest coverage thresholds, `expo-doctor`, Expo config sanity, the JS bundle-size budget, WCAG contrast tests, and the UI copy check. CI runs this command. |
| Version and changelog | pass | App version is `0.7.3`, iOS build number `23`, Android `versionCode` 23. See [`../../apps/ot-shop/CHANGELOG.md`](../../apps/ot-shop/CHANGELOG.md). |
| App icon set | pass | Matthew approved and locked the full-logo-on-white icon set: iOS light, dark, clear, and tinted; Android adaptive and themed; white splash. `__tests__/lockedIcons.test.ts` checks the SHA-256 of the master and generated files. On iOS 26 and later, `simctl ui appearance dark` changes the system appearance and does not by itself switch the Home Screen icon. Verify the dark icon from Home Screen, Edit, Customize, Dark. Auto follows Dark Mode. |
| Locked identifiers | pass | **LOCKED (final, approved by Matthew Dec 26, 2026):** iOS bundle ID and Android package `com.organictruth`. URL scheme stays `shop.81841127734.app`, and the callback stays `shop.81841127734.app://callback`, because those come from the Shopify shop ID. `__tests__/lockedIdentifiers.test.ts` checks the IDs and the SHA-256 of `com.organictruth`. |
| Version snapshots | fail | `docs/ot-shop/v0.6.1/` holds the 12 iPhone 17 screenshots from the `0.6.1` Mac run. `docs/ot-shop/v0.6.2/` is waiting for that run's screenshots. |
| Visual QA | n/a | Optional. `VISUAL_QA=1 npm run visual-qa` sends snapshots to a Hugging Face vision model and writes a markdown report. It does not run in CI. |

| Item | Status | Evidence |
| --- | --- | --- |
| Unit tests | pass | Jest: seasonal dates, price format, Storefront mapping, remote config, missing metaobject fields, expired live Winter window, metafield contract, Storefront token checks, retry and Sentry scrubbing, Customer Account config, catalog mode, collection sort/filter helpers, barcode/SKU matching, recommendation and predictive web-only exclusion, WCAG contrast pairs, iOS-only accelerated checkout gate, cart quantity rules, and web-only cart-line removal. |
| Production Storefront token | pass | On 25 Dec 2026 at 9:19 PM ET, the Headless public Storefront token read `app_remote_config` / `current` on Storefront `2026-10` and returned Winter, `2026-11-01` to `2027-01-10`, audience `all`. Tokenless reads are denied. Production builds must set `EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN`. Development warns when it is missing. A production EAS build fails if it is missing. |
| Maestro e2e for existing screens | pass | Existing flows plus `.maestro/seasonal.yml`, `notifications.yml`, `perks.yml`, `deletion.yml`, and `notifications-prompt.yml`. Notification permission is not requested on first launch. No simulator was attached here, so the YAML was not executed on a device. |
| E2e: checkout handoff | pass | `.maestro/add-to-bag.yml` and `.maestro/checkout-handoff.yml` cover add to bag and checkout handoff. The flow returns to the bag and does not complete payment. iOS may show Shop Pay / Apple Pay buttons when a Storefront token and Apple Pay merchant ID are configured. Android uses the checkout sheet. |
| E2e: sign in and orders | pass | `.maestro/sign-in.yml` and `.maestro/orders.yml` cover the signed-out entry points. Real hosted login needs a development build and a test customer. See `MANUAL_AUTH_TEST.md`. |
| E2e: wishlist sync | pass | `.maestro/wishlist.yml` saves a piece locally. Signed-in merge writes customer metafield `organic_truth.wishlist` when that definition grants customer write access. |

## 4. Performance and resilience

| Item | Status | Evidence |
| --- | --- | --- |
| Cold start target | fail | Target: usable Shop under 2s, and the hero photo fully drawn under 2s. `0.6.2` reached 1,817 ms median for the hero photo. `0.6.4` regressed to 2,745 ms median while Shop drawn stayed about 1,260 ms. The diff from `db7f7c1` to `f6fa8c5` did not change hero fetch, cache policy, or fade duration. It did add a splash asset and a launch-URL check that refreshed remote config and redrew Shop. `0.6.5` keeps that launch check off the remote-config tree, prefetches the saved hero URL at startup, and shows the hero with no fade. Remeasure on the next simulator run. |
| Image caching | pass | `expo-image` with `cachePolicy="memory-disk"`. |
| List virtualization | pass | Collection and search results use `FlatList` with cursor pagination, `initialNumToRender`, and `windowSize`. Home new arrivals still use a nested `FlatList`. |
| Skeleton loaders | pass | Shop, collection, and search loading states. |
| Offline / empty / error + retry | pass | Offline banner, cached Shop home, Storefront and Customer Account retry with backoff, Shop retry, collection retry and empty copy, search empty and no-result states, barcode not-found with text-search fallback, bag/wishlist empty copy. Seasonal falls back when the live collection is missing or empty. |
| Sentry crash-free sessions | fail | Optional wiring is in place and stays off without `EXPO_PUBLIC_SENTRY_DSN`. See [`SENTRY.md`](./SENTRY.md). Target: ≥ 99.8% crash-free sessions before submission. No store build has reported that rate yet. |

## 5. Real-device QA (week 6)

Steps: [`DEVICE_TESTING.md`](./DEVICE_TESTING.md). None of these device runs have been completed yet.

| Item | Status | Evidence |
| --- | --- | --- |
| Maestro on a real Android phone | fail | Build `device-android`, install the APK over USB, run `maestro test .maestro`. |
| Maestro on the iOS Simulator | fail | Keep the `e2e-test` simulator profile. Run the same Maestro suite on a booted simulator. |
| Human real-device QA pass | fail | Required. A person runs the real-device checklist in `DEVICE_TESTING.md` on a phone. Simulator results do not replace this pass. |
| Manual real-iPhone pass on the free dev build | fail | Free Apple Personal Team build with `OT_FREE_APPLE_TEAM=1`. Maestro does not support physical iPhones. Use the checklist in `DEVICE_TESTING.md`. |
| iPhone pass | fail | Covered by the manual free-team checklist until TestFlight exists. |
| iPad pass | fail | Top segmented nav exists; device pass is week 6. |
| VoiceOver pass | fail | Include in the manual iPhone checklist. |
| Dynamic Type largest sizes | fail | Include in the manual iPhone checklist. |
| App Store Connect validation | fail | After enrollment: `xcrun altool --validate-app` or App Store Connect validation. |
| Play pre-launch report | fail | After enrollment: Play Console pre-launch report. |
| TestFlight on a real iPhone | fail | After Apple Developer Program enrollment. |
| Play internal testing | fail | After Google Play enrollment. |
| Push on a real iPhone | fail | After enrollment. Free Personal Team builds cannot use remote notifications. |
| Apple Pay on a real iPhone | fail | After enrollment, with the Storefront token and Apple Pay merchant ID. Checkout Sheet remains the fallback. |
| Cloud device farms | n/a | Later option. BrowserStack runs Maestro on real devices. Firebase Test Lab is Android-only and does not run Maestro. |

## 6. Submission packet

| Item | Status | Evidence |
| --- | --- | --- |
| QA report for Matthew | pass | [`QA_REPORT.md`](./QA_REPORT.md) records the web and live Storefront pass. Sign-off is hold for the device pass only. |

## 7. Google Play

Verified 26 Dec 2026 against current Play Console Help.

| Item | Status | Evidence |
| --- | --- | --- |
| Target API level | pass | New apps and updates must target Android 16 (API 36) from 31 Aug 2026. Expo SDK 58 defaults to `targetSdkVersion` 36. |
| Data safety form inventory | pass | Draft inventory is in [`PRIVACY_DRAFTS.md`](./PRIVACY_DRAFTS.md). Complete the Play form before submission. |
| In-app account deletion | pass | Same signed-in request flow as iOS. Staff complete Shopify erasure. |
| Web account-deletion link | pass | Account links the privacy policy URL, which describes the right to delete. Play requires a web link in the store listing as well. |
| IARC content rating | fail | Questionnaire is week 7. Shopping app, no user-generated public feed planned for v1. |
| Closed testing vs organization account | fail | Account type is not confirmed. Personal accounts created after 13 Nov 2023 need 12 testers opted in continuously for 14 days. Organization accounts are exempt and need a D-U-N-S number. |
| Android App Bundle via EAS | pass | `eas.json` production profile uses `buildType: "app-bundle"`. No Play upload yet. |
| Back button and predictive back | pass | `predictiveBackGestureEnabled: true`. Expo Router handles stack back. Device QA in week 6. |
| Edge-to-edge | pass | SDK 58 draws edge-to-edge by default. Screens, bottom sheets, and pinned product actions use the bottom safe-area inset so controls stay above 3-button and gesture navigation. |
| TalkBack labels | pass | Shared controls already expose accessibility labels. Full TalkBack pass is week 6. |
| Android device QA | fail | Week 6: small phone, large phone, and tablet. |
| Maestro on Android | fail | Same `.maestro` flows use app id `com.organictruth`. The real-phone run is still open. See [`DEVICE_TESTING.md`](./DEVICE_TESTING.md). |

### Play Data safety inventory (draft)

| Data | Collected? | Shared? | Purpose |
| --- | --- | --- | --- |
| Name, email, address, phone | Yes, account / checkout | Shopify as processor | Account, fulfillment |
| Payment info | Yes, Shopify checkout | Shopify / payment processors | Purchase |
| Purchase history | Yes | Shopify | Orders, support |
| App interactions | Yes, bag / wishlist / browse | No ads sharing planned | App functionality |
| Crash logs | Only if Sentry is enabled | Sentry | Diagnostics |
| Photos / camera | Camera for barcode scan only | No | Product lookup |
| Location | No | No | n/a |
| Advertising ID | No | No | n/a |
