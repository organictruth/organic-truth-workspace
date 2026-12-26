# Roadmap

UX behavior follows [`UX_SPEC.md`](./UX_SPEC.md). Week 1 implements the shell and the pieces that can land without later native modules. Everything else stays on this roadmap.

## Week 1 — scaffold (this milestone)

- Expo app, Organic Truth design system, gold fire-O logo
- Five destinations: Shop, Seasonal, Wishlist, Bag, Account
- Phone: bottom pill tab bar. Wide / tablet: top segmented control
- Seasonal label from remote config (Winter now; Valentine's from 11 Jan; otherwise Trending)
- Live Storefront catalog by default; mock catalog as a dev fallback
- Shop home: search field, rotating promo strip with pause, remote-config hero, collection tiles, rails, new arrivals
- Text search works. Image and barcode controls are present as later-week entry points
- Product detail, local bag, signed-out Account with Sign In / Create Account pinned at the bottom
- Remote config, tests, docs
- Release-gate foundations: a11y labels, Dynamic Type, safe areas, FlatList grids, skeletons, retry states, Maestro flows for existing screens, mock mode hard-disabled in production
- Living checklist: [`RELEASE_GATE.md`](./RELEASE_GATE.md)

## Week 2 — PDP, collections, search, barcode

Richer product detail (gallery zoom, sold-out variants, related rail), collection grid with filter/sort, search results polish, `expo-camera` barcode lookup.

## Week 3 — bag and checkout sheet

Storefront cart, quantity steppers, `@shopify/checkout-sheet-kit`, Shop Pay. Apple Pay through Checkout Sheet Kit. Guest checkout allowed.

## Week 4 — Customer Account and wishlist sync

OAuth PKCE sign-in, orders and tracking, wishlist sync to a customer metafield.

## Week 5 — seasonal metaobject and push

Seasonal tab and campaign heroes from the Shopify metaobject, `expo-notifications`. Ask for permission in context, not on first launch.

## Week 6 — device QA

This is the release-quality gate before TestFlight. Run [`RELEASE_GATE.md`](./RELEASE_GATE.md) on iPhone and iPad, fill [`QA_REPORT_TEMPLATE.md`](./QA_REPORT_TEMPLATE.md), and do not proceed with any fail on a required item.

iOS and Android device passes, VoiceOver, Dynamic Type, Reduce Motion, mock vs live catalog, cold-start timing.

## Week 7 — TestFlight

Only after the week 6 gate is green. EAS Build (free tier as available), TestFlight, store listing prep, privacy nutrition labels, accurate metadata.

## Later / not week 1

- Image search using embeddings of our own product photos
- Siri search
- Perks page for approved, real offers only
- Early-access gates only if an approved Shopify rule exists
- Sentry free tier for crash reporting
- `lottie-react-native` for a few editorial animations
- Shopify analytics events

No paid services. Do not promise app-only discounts or express shipping unless the offer is real in Shopify and approved.
