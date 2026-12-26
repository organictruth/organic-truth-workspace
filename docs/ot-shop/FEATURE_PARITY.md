# Feature parity

Week 3 adds the Storefront cart and checkout sheet. Later weeks cover accounts and seasonal push. Patterns are general shopping-app patterns, not a copy of another retailer's app.

| Feature | Now (week 2) | Later |
| --- | --- | --- |
| Tabs: Shop, Seasonal, Wishlist, Bag, Account | Yes. Brand tab bar. Seasonal title from config/date logic. | Seasonal content from Shopify metaobject. |
| Shop home | Hero, collection rails, new arrivals. Live Storefront by default; mock catalog as a dev fallback. Empty rails are hidden. | Richer collection previews. |
| Seasonal tab | Title and collection handle from remote config + date windows. Winter now; Valentine's from 11 Jan. | Metaobject-driven campaigns and early-access drops. |
| Wishlist | Local save/unsave. | Sync to a customer metafield after sign-in. |
| Bag | Storefront cart, quantity steppers, discount codes, checkout sheet. | — |
| Account | Signed-out screen, Sign In / Create Account pinned at bottom, stub auth. | Customer Account API, orders, addresses. |
| Order tracking | Not in week 1. | Order list and status from Customer Account API. |
| Text search | Predictive search, recent queries, result filters/sort, empty and no-result states. | Image search later. |
| Barcode search | `expo-camera` scanner matching variant barcode or SKU, with a not-found path. | — |
| Image search | Not in week 1. | Later exploration only if it stays on free APIs. |
| Push | Not in week 1. | `expo-notifications`. |
| Shop Pay | Checkout Sheet Kit. iOS may also show Shop Pay / Apple Pay buttons. Android pays inside the sheet. | Apple Pay merchant setup if not configured. |
| Early-access drops | Not in week 1. | Remote config + customer audience. |
| Collection previews | Horizontal rails on Shop plus a dedicated collection grid with sort, Storefront filters, and pagination. | Preview sheets if needed later. |
| Remote banners / in-app messages | Bundled JSON, perk banner, dismissible sheet. | Metaobject or static JSON URL, no app update required. |
