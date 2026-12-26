# Changelog

Every user-facing change bumps `version` in `app.config.ts` and `package.json`, and the iOS build number and Android `versionCode`.

## 0.7.3 — device polish

- A live `hero` value that is an image URL is used as the hero picture. The Cormorant title falls back to the bundled headline, and no URL or path is rendered as text.
- `headline` is the title. `image_url` and `image_url_landscape` are the pictures. A live image still gets the scrim. With no live image, Winter keeps the fox hero and Valentine's keeps the heart hero.
- The product page keeps the shipping line and the rest of the page above the sticky Add to bag bar. The gallery stays full-bleed, with a top scrim, a light status bar, and ivory circles behind Back and Bag.
- Signed-out Account scrolls Help & legal fully above the pinned Sign In buttons.
- Sort chips keep their full labels and scroll sideways, with the fade and chevron when more chips sit past the edge.
- The Shop search header is solid ivory with a hairline shadow, so content does not show through it.
- Tab screens leave room under the last tile so the floating tab bar does not cut collection labels.
- The iOS bundle ID and Android package are `com.organictruth`. **LOCKED (final, approved by Matthew Dec 26, 2026).** The deep-link scheme and callback stay `shop.81841127734.app` and `shop.81841127734.app://callback`.

## 0.7.2 — editorial hero images

- Shop home shows a two-slide hero carousel: crystal wind chime, then the pearl set. Each slide opens its product.
- Winter uses the fox sweatshirt through 10 Jan 2027. Valentine's uses the heart jewelry set from 11 Jan through 14 Feb.
- Collection and product tiles use the approved photos, headlines, alt text, and scrim values. The leopard puffer vest headline is "Leopard, zipped up warm".
- The pearl landscape slide lifts its title so the necklace drop stays clear of the type.

## 0.7.1 — hero image scrim

- Shop, Seasonal, and collection tiles use top and bottom gradient scrims so overlay titles stay readable on full-frame photos.
- Remote config can set `image_url`, `image_url_landscape`, `product_handle`, `headline`, `alt`, and `scrim` (`dark` or `light`). The default scrim is dark.
- The guaranteed bottom scrim opacity is 0.65. A 0.60 espresso scrim over a white photo left ivory text below WCAG AA.

## 0.7.0 — luxury polish

- Text Back, Bag, and Save controls are thin-stroke icons, with a live bag count and a wishlist heart that fills when saved.
- Tab screens keep one large Cormorant title. The brand mark stays quiet in a slim header, and the title returns there after scroll on Seasonal and Account.
- Product pages use a full-bleed gallery, a transparent header that becomes solid on scroll, a sticky price and Add to bag bar, a three-line description, and Details, Shipping & returns, and Care accordions.
- Seasonal opens with an editorial hero. Product cards keep a 4:5 crop, two-line titles, and a heart on the image.
- Signed-out Account leads with a welcome block and three benefit rows. Privacy, support, and account deletion sit in Help & legal.
- Before: Galaxy S24 screens showed text Back/Bag/Save, duplicated Account and Winter titles, and a generic Product header. After: icon controls, one editorial title, and a flagship product layout.

## 0.6.13 — iOS sort hint at large Dynamic Type

- After the sort chip row is swiped to the end, the right-edge fade and chevron hide at extra-extra-large Dynamic Type. End detection uses an 8 dp tolerance, content inset, and the settled scroll position.

## 0.6.12 — sort chip scroll hint

- The sort chip row shows a right-edge fade and chevron whenever more chips sit past the visible edge, including narrow screens at large text. The hint hides once the row is scrolled to the end.

## 0.6.11 — Galaxy S24 shop layout

- The New arrivals heading is a normal text node above a non-virtualized product grid, so it stays visible and reachable on a 360 dp phone.
- Product grids use 2 columns on phones from 360 to 430 dp, including font scale up to 1.3. The Galaxy S24 default width is 360 dp.
- The sort chip row leaves about a third of the next chip visible, fades the right edge, and scrolls the selected chip into view.

## 0.6.10 — cold sign-in callback message

- Every sign-in callback, including a cold launch and the startup race, goes through one handler. The handler completes the auth session when one is waiting, and otherwise Account shows "Sign-in didn't complete, try again".

## 0.6.9 — welcome after a link, and sign-in callback

- A launch that opened from a link keeps the Welcome sheet hidden for the rest of that session, including after the product route is showing.
- The sign-in callback opens Account instead of an unmatched route. If no sign-in is waiting, Account says "Sign-in didn't complete, try again".
- The browse flow swipes the sort chip row itself so the price chip can be tapped on iOS. The row shows a scroll hint.
- Prettier and ESLint ignore leftover native build folders under `modules/`.

## 0.6.8 — pending link hardening

- The Android holder keeps only shopper `VIEW` links for the app scheme or `organictruth.shop`. A sign-in callback cannot replace a pending product link, and this path does not route the callback.
- A pending link expires after 8 seconds. A plain launcher start clears it, so reopening the app does not return to an old product.
- A link is marked handled only after the route changes. If navigation runs before the router is ready, the app retries.
- The Welcome sheet stays hidden while a shopper link is still pending.
- `validate:strict` checks that the config plugin, and any generated `MainActivity.kt`, contain `setIntent` and the capture call.
- Dev builds log `getLinkingURL()` during startup so a device repro can show whether expo-linking saw the early link.

## 0.6.7 — real-device layout and launch links

- A product link opened 45–75 ms after launch is stored on the Android activity before JavaScript starts. React Native drops `onNewIntent` until the bridge is ready, and Android does not replace the launch intent unless the activity calls `setIntent`. The app reads that stored URL once, opens the product, and hides the Welcome sheet. `scripts/repro-deeplink-race.sh` repeats the adb race.
- Bottom sheets, the filter modal, the notification prompt, the product Add to bag bar, and account deletion keep their controls above the system navigation bar on both 3-button and gesture navigation. Signed-out Account buttons sit above the tab bar on phones; the tab bar already clears the navigation bar.
- Tab labels stay on one line and shrink slightly when the screen is narrow or the font scale is larger.
- The sort chip row shows a scroll indicator and an edge fade. The browse flow scrolls the row sideways before tapping Price: low to high.
- The New arrivals heading is a stable accessibility target so Shop can scroll to it on shorter screens.
- Public web links cannot use `organictruthllc.com`. The support inbox stays `organictruth@organictruthllc.com`, with an optional `EXPO_PUBLIC_SUPPORT_EMAIL` override, and Account still shows that row.
- Customer Account sign-in still reads the authorization host from Shopify discovery. No account host is hard-coded.

## 0.6.6 — Android deep links and splash

- A deep link that arrives while the app is still starting is buffered and opened after the router mounts.
- Deep-link Maestro flows wait for Shop before opening the link. Checkout close accepts both Close and Close Checkout.
- The Android splash uses a padded full logo so the lettering stays inside the Android 12 safe circle. iOS splash is unchanged.
- `npm run snapshots -- --out <dir>` can write screenshots outside the repo.

## 0.6.5 — hero timing and dark icon check

- The welcome-sheet launch check no longer refreshes remote config, so it does not redraw the Shop hero.
- The last hero image URL is saved and prefetched at startup. The hero photo appears with no fade.
- iOS 26 and later show the dark home-screen icon only after Home Screen, Customize, Dark or Auto. System Dark Mode alone keeps the light icon.

## 0.6.4 — deep-link welcome and locked icons

- A cold launch from a product, collection, or seasonal link does not show the welcome sheet. The sheet can still appear on a later normal Shop visit.
- The `pdp-bag` Maestro flow scrolls to New arrivals without the manual swipes that overshot the heading.
- The approved full-logo icon set is locked. `__tests__/lockedIcons.test.ts` fails if those files change.

## 0.6.3 — full logo app icon

- Matthew approved and locked this icon set: iOS light, dark, clear, and tinted; Android adaptive and themed; white splash.
- The app icon is the full Organic Truth logo on white `#FFFFFF`: wreath, lettering, and fire O.
- iOS uses an Icon Composer `.icon` bundle with a white light background and an espresso `#29251F` dark background. The logo fills about 86% of the icon height. The flat 1024 marketing icon is opaque RGB.
- Android uses a white adaptive background, a foreground whose farthest pixel sits just inside the 66% safe zone, and a monochrome themed layer.
- The splash screen shows the full logo on white, with an espresso background in dark mode.
- An optional darker-gold shadow behind the logo is available in the icon generator and is off by default.

## 0.6.2 — week 6 deep links, hero, and snapshots

- A deep-linked product or collection shows Back and returns to Shop, so the tab bar is reachable.
- The seasonal tab reads the bundled title on the first frame. It does not flash Trending.
- The Shop hero paints immediately, prefetches a screen-sized Shopify image, and keeps a local placeholder.
- `npm run snapshots` copies collected screenshots even when a Maestro flow fails, and writes an index.
- Maestro covers the remaining simulator flows: larger Shop swipes, stack Back, and the checkout Close control.
- iPhone 17 simulator: Maestro passed 17 of 18 flows. Shop drawn was 1,276 ms. The hero photo was fully drawn in 1,817 ms median.

## 0.6.1 — week 6 simulator fixes

- Cart ID writes fail soft when SecureStore cannot use the keychain. The bag stays in memory, and shoppers never see the raw native error.
- Search runs on the first tap of Search while the keyboard is open, and return submits the query.
- The welcome sheet exposes an accessible `welcome-sheet` container.
- Stack back buttons read Back. The iOS back gesture stays enabled.
- Barcode lookup stays above the keyboard, and return submits the code.
- Maestro flows use independent welcome and push-prompt launch arguments, stable test IDs, and header Back.
- iPhone 17 simulator: `validate:strict` passed and Maestro passed 15 of 18 flows. Cold start median was 1,223 ms to Shop drawn, 1,573 ms to hero text, and 2,580 ms to the hero photo fully drawn.

## 0.6.0 — week 6

- Release hardening: retry with backoff, offline banner, cached Shop home, optional Sentry with privacy scrubbing.
- Live remote config falls back field by field, and an expired live window uses the bundled seasonal schedule.
- Production builds require the Headless Storefront token.
- Real-device testing profiles, Maestro launch arguments, and local screenshot collection.
- Release discipline: locked identifiers, strict validation, versioned snapshots, and changelog.

## 0.5.0 — week 5

- Seasonal tab and campaign content from the Shopify metaobject, with bundled Winter and Valentine's defaults.
- Push priming after add to bag, notification settings, and the `app-early-access` tag gate.

## 0.4.0 — week 4

- Customer Account sign-in with PKCE, profile, addresses, orders, and tracking.
- Wishlist sync to the customer metafield, and the signed-in account deletion request.

## 0.3.0 — week 3

- Storefront cart, quantity steppers, discount codes, and Checkout Sheet handoff.
- iOS Shop Pay and Apple Pay buttons. Android payment stays in the Checkout Sheet.

## 0.2.0 — week 2

- Collection browse, product detail, predictive search, and barcode lookup.
- Luxury design tokens, light and dark appearance, and contrast checks.

## 0.1.0 — week 1

- Expo Router shell with Shop, Seasonal, Wishlist, Bag, and Account.
- Live Storefront catalog by default, web-only product exclusion, and the first release-gate checklist.
