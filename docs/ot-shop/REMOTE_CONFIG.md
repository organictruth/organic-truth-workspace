# Remote config

Hero banners, promo-strip messages, in-app messages, the seasonal tab, and simple A/B flags can change without an app update.

Week 1 loads a bundled mock document: `apps/ot-shop/src/remoteConfig/bundled.json`.

## Runtime

`loadRemoteConfig()` chooses a source from `EXPO_PUBLIC_REMOTE_CONFIG_SOURCE`:

| Source | Behavior |
| --- | --- |
| `bundled` | Use the packaged JSON. Default for week 1. |
| `url` | Fetch `EXPO_PUBLIC_REMOTE_CONFIG_URL`. |
| `metaobject` | Read a Storefront metaobject and parse its `payload` JSON field. |

Successful remote payloads are cached in AsyncStorage for 15 minutes. If the network fails or the payload is invalid, the loader uses a valid cache, then the bundled defaults.

Date windows are inclusive calendar dates (`YYYY-MM-DD`) in America/Detroit. In-app messages also filter by audience: `all`, `signed-in`, or `signed-out`.

Production reads the Storefront metaobject `app_remote_config` / `current`. Storefront omits empty fields. A missing or empty `collection_handle`, `hero`, or `payload` falls back field by field to the bundled defaults. If the live `start`/`end` window does not cover today in America/Detroit, the app ignores that live season and uses the bundled schedule. A collection handle that resolves to no products also falls back to the bundled live collection. The Seasonal tab never renders an empty edit or a blank hero when a bundled default exists.

The Headless Storefront token needs `unauthenticated_read_metaobjects`. Tokenless catalog reads work on this shop, but the metaobject read is denied without that scope.

## JSON shape

```json
{
  "version": 1,
  "heroBanners": [
    {
      "id": "hero-example-winter",
      "kind": "preview",
      "eyebrow": "The shop",
      "title": "Quiet pieces for everyday rooms",
      "subtitle": "Michigan to the world",
      "ctaLabel": "Shop new arrivals",
      "ctaHref": "/",
      "imageKey": "hero-example",
      "imageUrl": "",
      "imageUrlLandscape": "",
      "productHandle": "",
      "headline": "",
      "alt": "",
      "scrim": "dark",
      "start": "2026-11-01",
      "end": "2027-01-10"
    }
  ],
  "perkBanner": {
    "id": "perk-app-preview",
    "text": "App preview · Michigan to the world",
    "href": "/",
    "start": "2026-01-01",
    "end": "2027-12-31"
  },
  "perkBanners": [
    {
      "id": "perk-ships-internationally",
      "text": "Ships internationally",
      "href": "/",
      "start": "2026-01-01",
      "end": "2027-12-31"
    }
  ],
  "inAppMessages": [
    {
      "id": "welcome-signed-out",
      "title": "Welcome",
      "body": "Browse the shop, save pieces, and add them to your bag.",
      "ctaLabel": "Start shopping",
      "ctaHref": "/",
      "start": "2026-01-01",
      "end": "2027-12-31",
      "audience": "signed-out"
    }
  ],
  "seasonalTabs": [
    {
      "title": "Winter",
      "collectionHandle": "example-winter",
      "start": "2026-11-01",
      "end": "2027-01-10"
    }
  ],
  "experiments": {
    "shopHero": "editorial"
  }
}
```

`heroBanners[].kind` may be `editorial`, `early-access`, or `preview`. Early-access and preview heroes are presentation only unless a real approved offer exists.

If `perkBanners` has more than one active item, the Shop promo strip rotates and shows a Pause control.

## Shopify metaobject definition (create later)

Do **not** create this in Shopify during week 1. When ready, add a metaobject definition:

| Setting | Value |
| --- | --- |
| Name | App remote config |
| Type | `app_remote_config` |
| Access | Storefronts: read |

Fields:

| Key | Name | Type | Notes |
| --- | --- | --- | --- |
| `payload` | Payload | `json` | Full remote-config document above. |
| `updated_note` | Updated note | `single_line_text_field` | Optional merchant note. |

Create one entry with handle `current`. Publish it so the Storefront API can read it. The app queries:

```graphql
query AppRemoteConfig($handle: MetaobjectHandleInput!) {
  metaobject(handle: $handle) {
    handle
    type
    fields {
      key
      type
      value
    }
  }
}
```

Variables: `{ "handle": { "type": "app_remote_config", "handle": "current" } }`.

The Headless Storefront token needs `unauthenticated_read_metaobjects`.

A static JSON file on any free HTTPS host is the other production source. Point `EXPO_PUBLIC_REMOTE_CONFIG_URL` at it and set the source to `url`.
