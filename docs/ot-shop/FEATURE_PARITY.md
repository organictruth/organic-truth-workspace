# Feature parity

Day 1 is the week 1 milestone. Phase 2 covers later weeks. Patterns are general shopping-app patterns, not a copy of another retailer's app.

| Feature | Day 1 (week 1) | Phase 2 |
| --- | --- | --- |
| Tabs: Shop, Seasonal, Wishlist, Bag, Account | Yes. Brand tab bar. Seasonal title from config/date logic. | Seasonal content from Shopify metaobject. |
| Shop home | Hero, collection rails, new arrivals. Live Storefront by default; mock catalog as a dev fallback. Empty rails are hidden. | Richer collection previews. |
| Seasonal tab | Title and collection handle from remote config + date windows. Winter now; Valentine's from 11 Jan. | Metaobject-driven campaigns and early-access drops. |
| Wishlist | Local save/unsave. | Sync to a customer metafield after sign-in. |
| Bag | Local bag, add from product detail. | Storefront cart + Checkout Sheet Kit. |
| Account | Signed-out screen, Sign In / Create Account pinned at bottom, stub auth. | Customer Account API, orders, addresses. |
| Order tracking | Not in week 1. | Order list and status from Customer Account API. |
| Text search | Basic search screen wired to Storefront `search`. | Richer search, recent queries, filters. |
| Barcode search | Not in week 1. | `expo-camera` scanner. |
| Image search | Not in week 1. | Later exploration only if it stays on free APIs. |
| Push | Not in week 1. | `expo-notifications`. |
| Shop Pay | Architecture only. | Checkout Sheet Kit. |
| Early-access drops | Not in week 1. | Remote config + customer audience. |
| Collection previews | Horizontal rails on Shop. | Dedicated collection browsing and preview sheets. |
| Remote banners / in-app messages | Bundled JSON, perk banner, dismissible sheet. | Metaobject or static JSON URL, no app update required. |
