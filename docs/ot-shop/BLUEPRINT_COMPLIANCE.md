# Blueprint compliance

Derived from the internal luxury blueprint (kept outside the repo). This checklist records current status. It does not copy the blueprint.

Status key: **done** / **in progress** / **later**

## Day 1

| Item | Status | Notes |
| --- | --- | --- |
| Design tokens, two fonts, light and dark semantic colors | done | Cormorant + Instrument Sans. Light and dark palettes follow system appearance. Rose-gold is decoration on light surfaces. |
| Tab shell | done | Shop, Seasonal, Wishlist, Bag, Account. |
| Editorial home | done | Full-bleed hero with Cormorant overlay, collection tiles with consistent cover crop, and generous section spacing. |
| Collection grid | done | Two-column 4:5 cards, heart on the image, sort, filters, pagination. |
| Filters, sort, applied filters, in-stock | in progress | Storefront filters and sort are live. Applied-filter chips and a dedicated in-stock control are still being tightened. |
| Text search, predictive suggestions, recents | done | Predictive products, recent searches, empty and no-result states. |
| Barcode search | done | `expo-camera` plus barcode/SKU lookup and a not-found path. |
| PDP gallery, zoom, size buttons, wishlist | done | Full-bleed gallery with page dots and pinch zoom, variant chips, heart, sticky Add to bag, collapsed description, and Details / Shipping & returns / Care. |
| Related products and recently viewed | done | `productRecommendations` plus local recently viewed. |
| Bag and guest checkout | done | Storefront cart, quantity steppers, discount codes, subtotal, estimated tax, and shipping note. Guest checkout stays allowed. |
| iOS accelerated Shop Pay / Apple Pay buttons | in progress | Buttons render on iOS only. They need the Storefront token; Apple Pay also needs `EXPO_PUBLIC_APPLE_PAY_MERCHANT_ID`. |
| Android checkout | done | Android payment stays inside the Checkout Sheet. |
| Sign-in, orders, tracking | done | PKCE Customer Account sign-in, profile, addresses, orders, and tracking links. |
| Guest wishlist, sync after sign-in | in progress | Guests stay local. Sign-in merges into `organic_truth.wishlist` when the metafield definition allows customer writes. |
| Signed-out, empty, error, sold-out states | done | Shop, collection, search, PDP, barcode, bag, wishlist, and signed-out Account. |
| Accessibility | in progress | Labels, Dynamic Type, contrast tests, 44 pt / 48 dp targets. Icon controls keep the previous accessibility labels. Device VoiceOver and TalkBack passes still need hardware. |
| Push priming | done | Soft pre-prompt appears after add to bag, not on first launch. Settings cover order updates, drops, and seasonal notes. |
| Deep links | in progress | Custom scheme works. Universal links need domain files. |
| In-app account deletion path | done | Signed-in confirmation records a request, clears local data, and signs out. The signed-out web deletion link stays in Help & legal. |
| Privacy policy | done | Account Help & legal links the store policy. |
| Analytics events | later | First-party taxonomy after core shopping works. |
| Crash reporting | in progress | Sentry initializes only when `EXPO_PUBLIC_SENTRY_DSN` is set. Events strip identity and sensitive headers. Crash-free session rate needs a store build. |
| Tests | done | Jest includes the Detroit seasonal boundary, early-access tag gate, and notification routes. Maestro covers seasonal, perks, and no launch notification prompt. |
| Skeletons, haptics | done | Shop, seasonal, and product skeletons match the final layout. Primary buttons, hearts, and variant chips use haptics. Press states scale to 0.98 unless Reduce Motion is on. |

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

## 0.7.0 before and after

| Surface | Before | After |
| --- | --- | --- |
| PDP header | Text Back, title Product, text Bag | Chevron, transparent overlay, bag icon with count, product name after scroll |
| PDP body | Title, price, Save to wishlist, full description, shipping links | Full-bleed gallery, Cormorant title, heart, variant chips, three-line description, accordions, sticky price + Add to bag |
| Seasonal | Brand header Winter plus a second Winter title, Save text on cards | Quiet brand mark, editorial hero, 4:5 cards with a heart |
| Account signed out | Duplicated Account title, privacy and deletion as headline links | Welcome block, three benefit rows, pinned Sign In, Help & legal at the bottom |
| Shop home | Hero present, tighter section rhythm | Full-bleed editorial hero, consistent tile crop, wider section spacing |

## Deviations

| Item | Reason |
| --- | --- |
| Collection and search grids use `FlatList`, not FlashList | Week 2 already virtualizes with cursors. FlashList can replace this after a device profile. |
| Product image aspect ratio stays 4:5 | Existing catalog cards. A 3:4 apparel crop can land with photography QA. |
| Shared-element PDP transition | Card-to-PDP uses the existing stack transition. Reduce Motion already disables sheet and zoom animation. A true shared-element handoff needs a later native pass. |
| Size guide | Needs garment measurements from Shopify metafields. |
| Search and predictive search skip the server-side `-tag` clause | Appending that clause made nonsense queries return unrelated products. The mapper still drops `channel:os-only` items. |
