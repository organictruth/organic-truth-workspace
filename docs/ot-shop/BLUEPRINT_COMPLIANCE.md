# Blueprint compliance

Derived from the internal luxury blueprint (kept outside the repo). This checklist records Day-1 status only. It does not copy the blueprint.

Status key: **done** / **in progress** / **later**

## Day 1

| Item | Status | Notes |
| --- | --- | --- |
| Design tokens, two fonts, light and dark semantic colors | done | Cormorant + Instrument Sans. Light and dark palettes follow system appearance. Rose-gold is decoration on light surfaces. |
| Tab shell | done | Shop, Seasonal, Wishlist, Bag, Account. |
| Editorial home | done | Live collections, hero, rails, and seasonal campaign content from the remote-config metaobject with bundled fallback. |
| Collection grid | in progress | Virtualized `FlatList` with sort, filters, pagination. FlashList is a later swap if profiling needs it. |
| Filters, sort, applied filters, in-stock | in progress | Storefront filters and sort are live. Applied-filter chips and a dedicated in-stock control are still being tightened. |
| Text search, predictive suggestions, recents | done | Predictive products, recent searches, empty and no-result states. Live typo results are below. |
| Barcode search | done | `expo-camera` plus barcode/SKU lookup and a not-found path. |
| PDP gallery, zoom, size buttons, wishlist | in progress | Gallery zoom, sold-out options, wishlist, shipping/returns links. Size guide and pinch-zoom on Android are later polish. |
| Related products and recently viewed | done | `productRecommendations` plus local recently viewed. |
| Bag and guest checkout | done | Storefront cart, quantity steppers, discount codes, subtotal, estimated tax, and shipping note. Guest checkout stays allowed. |
| iOS accelerated Shop Pay / Apple Pay buttons | in progress | Buttons render on iOS only. They need the Storefront token; Apple Pay also needs `EXPO_PUBLIC_APPLE_PAY_MERCHANT_ID`. |
| Android checkout | done | Android payment stays inside the Checkout Sheet. |
| Sign-in, orders, tracking | done | PKCE Customer Account sign-in, profile, addresses, orders, and tracking links. |
| Guest wishlist, sync after sign-in | in progress | Guests stay local. Sign-in merges into `organic_truth.wishlist` when the metafield definition allows customer writes. |
| Signed-out, empty, error, sold-out states | done | Shop, collection, search, PDP, barcode, bag, wishlist. |
| Accessibility | in progress | Labels, Dynamic Type, contrast tests, 44 pt / 48 dp targets. Web audit covered Shop, Seasonal, search, PDP, bag, and account. Device VoiceOver and TalkBack passes still need hardware. |
| Push priming | done | Soft pre-prompt appears after add to bag, not on first launch. Settings cover order updates, drops, and seasonal notes. |
| Deep links | in progress | Custom scheme works. Universal links need domain files. |
| In-app account deletion path | done | Signed-in confirmation records a request, clears local data, and signs out. |
| Privacy policy | done | Account links the store policy. |
| Analytics events | later | First-party taxonomy after core shopping works. |
| Crash reporting | in progress | Sentry initializes only when `EXPO_PUBLIC_SENTRY_DSN` is set. Events strip identity and sensitive headers. Crash-free session rate needs a store build. |
| Tests | done | Jest includes the Detroit seasonal boundary, early-access tag gate, and notification routes. Maestro covers seasonal, perks, and no launch notification prompt. |
| Skeletons, haptics | in progress | Skeletons exist. Haptics on size choice and add to bag. Shared-element transition is later. |

## Phase 2

| Item | Status |
| --- | --- |
| Visual search | later |
| Back-in-stock and price-drop alerts | later |
| For you rail | later |
| App-only early access content | later |
| Localization | later |
| Dark Mode store screenshot | later |
| Universal links from marketing | later |

## Phase 3

| Item | Status |
| --- | --- |
| Loyalty | later |
| Gift card balance | later |
| Richer video | later |
| Android accelerated wallet buttons | later, only if Shopify adds support |

## Contrast

Text uses espresso, copper, muted espresso, or ivory-on-copper. Rose-gold `#C08A64` on ivory is 2.78:1 and is decoration only. `__tests__/contrast.test.ts` asserts WCAG AA 4.5:1 for every text/background pair.

## Payments

`canShowAcceleratedCheckoutButtons()` is true only on iOS. Android checkout uses the Checkout Sheet. Documented in [`ARCHITECTURE.md`](./ARCHITECTURE.md) and [`RELEASE_GATE.md`](./RELEASE_GATE.md).

## Live search typos

Tested 26 Dec 2026 against `165e83-2.myshopify.com` Storefront `2026-10`, tokenless.

| Query | Search hits | Predictive products | Predictive queries |
| --- | --- | --- | --- |
| soap | relevant soap products | relevant | yes |
| sope | relevant soap products | relevant | none |
| saop | relevant soap products | relevant | none |
| necklace | relevant | relevant | yes |
| necklase | relevant | relevant | none |
| neklace | relevant | relevant | none |
| dress / dres / drss | relevant dresses | relevant | mixed |
| bracelet / braclet / bracelat | relevant | relevant | mixed |
| lavender / lavendar / lavander | relevant | relevant | mixed |
| pajama / pajamma / pajams | relevant | relevant | mixed |
| xyzzyqqq | empty without tag exclusion; unrelated hits when `-tag:'channel:os-only'` is appended | empty without exclusion | none |

Misspellings of real catalog words still returned relevant products. Query suggestions often disappeared on typos. Appending the web-only tag exclusion made the nonsense query `xyzzyqqq` return unrelated products, while the raw query returned none. Search and predictive search therefore send the shopper text and rely on the mapper to drop `channel:os-only` products. Collection and home listings still use the server-side exclusion query. Further ranking work is on the roadmap.

## Deviations

| Item | Reason |
| --- | --- |
| Collection and search grids use `FlatList`, not FlashList | Week 2 already virtualizes with cursors. FlashList can replace this after a device profile. |
| Product image aspect ratio stays 4:5 | Existing catalog cards. A 3:4 apparel crop can land with photography QA. |
| Screen titles use the 32 pt title style; home hero keeps 40 pt display | Matches the type roles without overflowing collection headers. |
| Shared-element PDP transition | Not in week 2. Reduce Motion already disables sheet and zoom animation. |
| Size guide | Needs garment measurements from Shopify metafields. |
| Search and predictive search skip the server-side `-tag` clause | Appending that clause made nonsense queries return unrelated products. The mapper still drops `channel:os-only` items. |
