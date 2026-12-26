# Organic Truth shop app — architecture

Week 2 catalog browsing for the Organic Truth iOS/Android shopping app in `apps/ot-shop`.

## Stack

- Expo SDK 58, React Native, TypeScript (strict), Expo Router
- Shopify Storefront API `2026-10` for catalog, collections, and search
- Shopify Customer Account API planned as OAuth 2.0 PKCE via `expo-auth-session` (stubbed in week 1)
- Checkout planned with `@shopify/checkout-sheet-kit` (architecture only in week 1)
- Remote config for banners, in-app messages, seasonal tab, and A/B flags
- Design tokens follow the internal luxury blueprint (kept outside the repo). See [`BLUEPRINT_COMPLIANCE.md`](./BLUEPRINT_COMPLIANCE.md).

## Folders

```
apps/ot-shop/
  src/app/                 Expo Router screens
  src/components/          Design-system and shopping UI
  src/theme/               Color, type, spacing, radii tokens
  src/storefront/          Typed Storefront documents, mapper, live + mock clients
  src/remoteConfig/        Bundled JSON, parser, filters, loader
  src/seasonal/            Seasonal tab date-window logic
  src/bag/                 Local bag store
  src/wishlist/            Local wishlist store
  src/auth/                Customer Account interface + week 1 stub
  src/checkout/            Checkout adapter interface + stub
  assets/brand/            Official gold fire-O logo exports and icon/splash composites
  assets/mock/             Original example-catalog stills
docs/ot-shop/              Product and engineering docs
```

## Data flow

1. `src/config/env.ts` reads `EXPO_PUBLIC_*` values.
2. `getStorefrontClient()` uses the live Storefront adapter by default. Set `EXPO_PUBLIC_CATALOG_MODE=mock` for the example-catalog fallback. A public Storefront token is sent when present; tokenless catalog reads are used otherwise.
3. Both adapters implement `StorefrontClient`: shop home, collection browse (sort, Storefront filters, cursor pagination), product detail with recommendations, search, predictive search, and barcode/SKU lookup.
4. GraphQL responses pass through `src/storefront/mapper.ts` into UI models. Products tagged with `EXPO_PUBLIC_WEB_ONLY_PRODUCT_TAG` (`channel:os-only`) are excluded server-side where the Storefront API allows it, and again in the mapper.
5. Remote config loads independently and drives hero banners, the promo strip, in-app messages, the seasonal tab, and experiment flags. See [`UX_SPEC.md`](./UX_SPEC.md) for navigation and Shop chrome.
6. Bag and wishlist are local React stores in week 1. Cart mutations and checkout come later.

## Auth plan

Week 1 exposes `CustomerAccountAuth` with `getSession`, `signIn`, `createAccount`, and `signOut`. The stub always reports a signed-out session.

Live config already in the app:

- Scheme / redirect: `shop.81841127734.app://callback`
- Discovery: `/.well-known/openid-configuration` and `/.well-known/customer-account-api` on `165e83-2.myshopify.com`
- PKCE via `expo-auth-session`
- Mobile logout: API call to `end_session_endpoint` returning `200`

Later weeks will complete the PKCE sign-in UI, store tokens in secure storage, query profile and orders, and sync wishlist to a customer metafield. The client ID comes from `EXPO_PUBLIC_SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID`.

## Checkout plan

The bag uses the Storefront Cart API. The cart ID is stored with `expo-secure-store` on device.

1. Create or update a Storefront cart.
2. Read `cart.checkoutUrl`.
3. Preload and present native checkout with `@shopify/checkout-sheet-kit`.
4. Clear the bag only after a completed checkout. Cancel and failure keep the bag and offer retry.
5. Keep a web fallback that opens the checkout URL.

Apple Pay is planned through Checkout Sheet Kit, not a separate payments SDK.

Accelerated Shop Pay and Apple Pay buttons are iOS only. `canShowAcceleratedCheckoutButtons()` returns true only on iOS. On Android, Shop Pay and Google Pay appear inside the Checkout Sheet when enabled on the store. Do not render one-tap wallet buttons on Android.

## Later native modules (not installed yet)

- `expo-notifications` for push
- EAS Build for store binaries
- Seasonal tab content from a Shopify metaobject (remote config already models this)

## Planned observability and polish (not installed yet)

These stay on free tiers and are **not** added in week 1:

- **Sentry** (free tier) for crash reporting and crash-free session tracking, planned in week 1 and wired later
- **lottie-react-native** for a small set of branded animations
- **Shopify analytics events** for product views, add-to-bag, and checkout start
- **Apple Pay** via Checkout Sheet Kit

No other third-party SDKs and no paid services.
