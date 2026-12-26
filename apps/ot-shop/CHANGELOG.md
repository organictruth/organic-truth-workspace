# Changelog

Every user-facing change bumps `version` in `app.config.ts` and `package.json`, and the iOS build number and Android `versionCode`.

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
