# Shopify admin setup

The app identifier is `com.organictruth` on iOS and Android. **LOCKED (final, approved by Matthew Dec 26, 2026).** Customer Account still uses the scheme `shop.81841127734.app` and the callback `shop.81841127734.app://callback`. Those values come from the Shopify shop ID, not from the bundle ID.

Do not create these from the app repo. Organic Truth creates them in Shopify admin.

## Remote config metaobject

Create a metaobject definition:

| Setting | Value |
| --- | --- |
| Name | App remote config |
| Type | `app_remote_config` |
| Storefront access | Public read |

Fields:

| Key | Type | Notes |
| --- | --- | --- |
| `title` | Single line text | Seasonal tab title, for example `Winter` |
| `collection_handle` | Single line text | Collection handle shown on the Seasonal tab |
| `hero` | Single line text | Legacy seasonal headline. Put the visible title here only when it is words, not a link. If this field contains an `http(s)` image URL, the app uses that URL as the hero image and does not show the URL as the title. |
| `headline` | Single line text | The hero headline. This is the Cormorant title. When set, it replaces `hero` and the payload title. Never put an image URL in this field. |
| `image_url` | URL | The hero image. Optional portrait or default image. This field takes the picture. Do not commit these images to the app repo. |
| `image_url_landscape` | URL | Optional wide hero image used at 768 dp and above. This field also takes a picture, not a headline. |
| `product_handle` | Single line text | Optional product handle. When set, the hero CTA opens that product. |
| `alt` | Single line text | Optional hero image alt text. |
| `scrim` | Single line text | Optional `dark` or `light`. Default `dark`. Dark uses an espresso gradient with ivory text. Light uses a linen gradient with espresso text. |
| `start` | Date | Inclusive start in America/Detroit |
| `end` | Date | Inclusive end in America/Detroit |
| `audience` | Single line text | `all`, `signed-in`, or `signed-out` |
| `payload` | JSON | Optional full remote-config document. When present, the app uses this instead of the discrete fields. Hero objects in the payload accept the same optional fields as `imageUrl`, `imageUrlLandscape`, `productHandle`, `headline`, `alt`, and `scrim`, plus the snake_case keys above. |

Create one entry with handle `current`. Publish it to the Storefront API.

Production builds read this metaobject, cache it for 15 minutes, and fall back to the bundled Winter and Valentine's defaults if the entry is missing. Empty fields are omitted by Storefront. The app fills each missing field from the bundled campaign. If the live window does not cover today in America/Detroit, the bundled schedule wins.

The live `current` entry can return an image URL in `hero`. The app treats that value as the hero image, keeps the bundled headline, and still draws the scrim. When `image_url` and `hero` are empty, Winter uses the bundled fox sweatshirt hero and Valentine's uses the bundled heart jewelry hero.

A text field is never shown in the app when it looks like a URL or a path.

Bundled windows:

- Winter: 1 Nov 2026 through 10 Jan 2027, America/Detroit
- Valentine's: 11 Jan 2027 through 14 Feb 2027, America/Detroit

## Wishlist customer metafield

Create a customer metafield definition:

| Setting | Value |
| --- | --- |
| Namespace and key | `organic_truth.wishlist` |
| Type | JSON |
| Customer Account API access | Read and write |

The app writes this only for the signed-in customer. Guests stay on the device.

## Push token customer metafield

Create a customer metafield definition:

| Setting | Value |
| --- | --- |
| Namespace and key | `organic_truth.push_token` |
| Type | Single line text |
| Customer Account API access | Read and write |

## Early access tag

Tag invited customers with `app-early-access`. The app shows the early-access perk and early-access hero only when the signed-in customer has that tag. Do not create a discount for this gate.
