# Setup

## App

```bash
cd apps/ot-shop
cp .env.example .env
npx expo start
```

The default catalog mode is **live**. The live app channel currently returns 1,965 products, all available for sale, and 194 collections. Set `EXPO_PUBLIC_CATALOG_MODE=mock` for the labeled example-product fallback.

Products tagged `channel:os-only` stay on the website. The tag is `EXPO_PUBLIC_WEB_ONLY_PRODUCT_TAG`. The app excludes them from listings and shows an organictruth.shop handoff if someone opens one by deep link.

Storefront catalog reads currently work tokenless on this shop. Production builds must set `EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN` to the Headless public token. That token read `app_remote_config` / `current` on Storefront `2026-10` at 9:19 PM ET on 25 Dec 2026. Tokenless metaobject reads are denied. Development warns when the token is missing. A production EAS build fails if it is missing. When the token is set, the app sends `X-Shopify-Storefront-Access-Token`.

Barcode search uses the camera. The permission copy is: "Organic Truth uses the camera to scan product barcodes and open the matching piece."

## Shopify Headless channel (free)

The Headless channel is Shopify's free sales channel for Storefront API and Customer Account API credentials.

1. Install Headless from the Shopify App Store: [Headless](https://apps.shopify.com/headless).
2. Open [Apps and sales channels](https://admin.shopify.com/store/165e83-2/settings/apps) for store `165e83-2` (`organictruth.shop`).
3. Create a storefront in Headless.
4. Open Storefront API credentials and copy the **public** access token.
5. Open Customer Account API settings and copy the public client ID.

Do not commit tokens. Private Storefront tokens stay on a server and are not used by this app.

## Environment values

Put these in `apps/ot-shop/.env` (never commit real tokens):

| Variable | Where it goes |
| --- | --- |
| `EXPO_PUBLIC_SHOPIFY_STORE_DOMAIN` | `165e83-2.myshopify.com` |
| `EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN` | Headless → Storefront API → public token |
| `EXPO_PUBLIC_SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID` | Headless → Customer Account API → client ID |
| `EXPO_PUBLIC_APPLE_PAY_MERCHANT_ID` | Apple Pay merchant ID for iOS accelerated checkout. Optional. |
| `EXPO_PUBLIC_CATALOG_MODE` | `live` (default) or `mock` |
| `EXPO_PUBLIC_REMOTE_CONFIG_SOURCE` | Dev default `bundled`. Production default `metaobject`. |
| `EXPO_PUBLIC_REMOTE_CONFIG_URL` | Optional static JSON URL |
| `EXPO_PUBLIC_REMOTE_CONFIG_METAOBJECT_TYPE` | Default `app_remote_config` |
| `EXPO_PUBLIC_REMOTE_CONFIG_METAOBJECT_HANDLE` | Default `current` |

Public domain: `organictruth.shop`. Storefront API calls use the myshopify host `165e83-2.myshopify.com`. Numeric shop ID: `81841127734`. Storefront API version pin: `2026-10`.

The store app identifier is `com.organictruth` on both iOS and Android. **LOCKED (final, approved by Matthew Dec 26, 2026).** EAS builds read that value from `app.config.ts`. The deep-link scheme stays `shop.81841127734.app`.

## Customer Account API (mobile public client)

Week 4 uses the live Customer Account client. Sign In and Create Account both open Shopify's hosted login:

- App scheme: `shop.81841127734.app`
- Redirect URI: `shop.81841127734.app://callback`
- PKCE via `expo-auth-session`
- Discovery:
  - `https://165e83-2.myshopify.com/.well-known/openid-configuration`
  - `https://165e83-2.myshopify.com/.well-known/customer-account-api`
- Mobile logout is an API call to `end_session_endpoint` that returns `200`, not a browser redirect. `id_token_hint` is required.

The Customer Account client is confirmed **Public (mobile app)**. Callback `shop.81841127734.app://callback` is saved. The client ID is unchanged and still belongs only in gitignored `.env` or EAS env.

Headless Customer Account clients receive a refresh token. App client IDs configured only through `customer_authentication` do not. The app refreshes when a refresh token is present and asks the shopper to sign in again when the access token expires without one.

Signed-in checkout passes the Customer Account access token as `buyerIdentity.customerAccessToken` and to Checkout Sheet Kit.

Wishlist sync uses customer metafield namespace `organic_truth`, key `wishlist`, type `json`. Push registration writes `organic_truth.push_token` as `single_line_text_field`. Both definitions exist on the live store with Customer Account API `READ_WRITE`. A signed-in write was not verified here because this environment has no test customer. The app keeps the local wishlist if the write is rejected, and it drops `channel:os-only` products during merge.

Manual sign-in steps: [`MANUAL_AUTH_TEST.md`](./MANUAL_AUTH_TEST.md).

## Live smoke check

```bash
cd apps/ot-shop
# optional: put the public token in gitignored .env
npm run smoke:live
```

The script prints shop name, product counts, home handles, one product, a search, the bundled seasonal fallback collections, and the `app_remote_config` / `current` metaobject. It never prints tokens. The metaobject read needs a Storefront token with `unauthenticated_read_metaobjects`.

## Device testing

Real-phone and simulator steps are in [`DEVICE_TESTING.md`](./DEVICE_TESTING.md).

## Checks

```bash
npx tsc --noEmit
npx expo lint
npx prettier --check .
npm test
```
