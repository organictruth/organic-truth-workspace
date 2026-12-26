# Organic Truth app — UX and behavior spec
## Learned from the public Free People shopping app experience

Prepared: Friday, Dec 25, 2026 (ET)
For: The Forge, to build Organic Truth's own shopping app
Stack assumed: Expo (React Native) + TypeScript, Shopify Storefront API, Customer Account API, Shopify Checkout Sheet Kit / Shop Pay

## Boundary

This spec describes **visible behavior and layout patterns only**.

- Sources are Matthew's screenshots, the public US App Store listing and its screenshots, the public iTunes lookup record, public App Store customer reviews, and public articles about the app.
- The Free People app binary was **not** opened, decompiled, or inspected for this document.
- Do **not** copy their images, marketing copy, fonts, logos, icon art, or distinctive decorative treatments into the Organic Truth project.
- Reference images live in `refs/` for internal study only. They must never be bundled, uploaded, or shipped.
- Match the **experience** (navigation, search entry points, promo slots, signed-out prompts, perks, wishlist, bag, account). Draw it as Organic Truth.

Observed vs inferred is marked throughout. Screens that are not in any public screenshot (product detail, collection grid, search results, wishlist contents, bag, checkout, signed-in account) are specified as **recommended Organic Truth behavior**, informed by public feature mentions, not as a traced copy of unseen Free People screens.

---

## 1. Sources and what each one shows

| Source | What it shows | Notes |
| --- | --- | --- |
| Matthew, Mac window of the Free People app, Dec 25, 2026, about 8:04 PM ET | Signed-out home: top tabs Shop / Holiday / Wishlist / Bag / Account; search "Search by text, images, or barcodes"; brand switcher; holiday shipping banner with a pause control; "App Early Access" hero; pinned Sign In and Create An Account | `refs/matthew/matthew-app-home.png` |
| Matthew, Mac App Store listing, Open state and Get state | Listing header, 54 ratings, 4.6, #3 Shopping, size 108.6 MB, iPad screenshots | `refs/matthew/matthew-appstore-open.png`, `matthew-earlier-2.png` |
| Matthew, earlier Safari capture | freepeople.com footer, not the app. Useful only as a public category list: New, Best Sellers, Gifts, Clothes, Jeans, Activewear, Intimates, Shoes, Accessories, Beauty + Wellness, Collections, Sale | `refs/matthew/matthew-earlier-1.png` |
| Public US App Store iPhone screenshots, Fall 2026 set | Shop home with category tiles; Movement hero; Movement events; app-only collection preview; lock-screen push | `refs/appstore/iphone-*.jpg` |
| Public US App Store iPad screenshots, including an older set dated in-image Mon Jan 6 | Older home titled Home, bag icon in the header, barcode icon in search, bottom tabs Shop / For You / Wishlist / Classes / Account | `refs/appstore/ipad-*.jpg` |
| App Store description and What's New, fetched Dec 25, 2026 | Browse categories, app-only offers, push for order status, sales, new collections. Version 26.11.2 (Dec 9, 2026): Siri search. Earlier 2026 notes: iOS 26 Liquid Glass | https://apps.apple.com/us/app/free-people/id659532790 |
| iTunes lookup, same day | Rating 4.92 from 313,738 ratings; version 26.11.2 | Different from the 4.6 / 54 ratings / #3 on Matthew's Mac App Store view. Treat Mac App Store figures as that view only. |
| Public reviews (App Store RSS) | Listing filters including an "available" filter; back-in-stock notifications; order history and returns; Apple Pay and PayPal mentioned at checkout; wishlist plus order tracking mentioned together | Anecdotal, not a screen spec |
| Public articles, 2013 | Historical: barcode scanner for in-store hangtags, shared bag with the website, order history, shipment tracking, back-in-stock alerts, app-only offers. Community photo features from that era are not visible in the 2025–2026 screenshots, so they are not required for v1 | Digital Commerce 360, Retail Dive archives |

Hugging Face vision: `Qwen/Qwen2.5-VL-72B-Instruct` via the Hugging Face router was run on the public screenshots. Its notes are in `refs/hf-vision-notes.md`. It mislabeled the Mac app window as a website and mixed App Store marketing captions with in-app UI. Every layout claim below was checked by viewing the images directly. Do not rely on the model notes alone.

A Google Play result titled "F.P. Boho Clothes & Dresses" (`com.usa.freepeople`) is **not** treated as the official app. A public review on that listing says it is not the real Free People app. It was not used.

---

## 2. Navigation model

### 2.1 Five primary destinations

The current app uses five destinations. Labels and placement change by device and season.

| Slot | Phone, Fall 2026 App Store shots | Matthew's Mac / iPad window, Dec 25, 2026 | Older iPad App Store shots |
| --- | --- | --- | --- |
| 1 | Shop | Shop | Shop |
| 2 | Trending | Holiday | For You |
| 3 | Wishlist | Wishlist | Wishlist |
| 4 | Bag | Bag | Classes (bag lived in the header) |
| 5 | Account | Account | Account |

**Pattern:** slot 2 is a seasonal or editorial destination whose label is content, not a fixed word. It has been "For You", "Trending", and "Holiday". Bag moved from a header icon into the tab bar in the newer phone layout.

**Placement:**
- Phone: floating bottom tab bar, pill-shaped, translucent (consistent with the Liquid Glass note in 2026 release notes). Selected tab is tinted and sits on a soft highlight. Icons are simple line icons: menu lines for Shop, sparkles for Trending, heart for Wishlist, bag for Bag, person for Account.
- Wide window (Matthew's Mac capture of the iPad app): the same five destinations sit in a **top segmented control**. Shop is selected with a filled capsule. There is no bottom tab bar in that capture.

**Organic Truth rule:** one information architecture, two presentations.
- Compact width: bottom tabs — Shop, Seasonal, Wishlist, Bag, Account.
- Regular width (tablet / large window): top segmented tabs with the same five destinations.
- Seasonal label comes from a Shopify metaobject (`label`, `starts_at`, `ends_at`). Default when no campaign is active: **Trending**. Winter now. **Holiday** only while a holiday campaign is scheduled. Valentine's from its scheduled start (planned Jan 11), without an app update.
- Do not add a Classes tab. That was an older Free People destination tied to their fitness studios.

### 2.2 Persistent chrome on Shop

Top to bottom on the current Shop home:

1. Centered screen title ("Shop"). Older iPad home used the title "Home".
2. Full-width search field.
3. Brand switcher row: primary brand on the left, sub-line on the right. A short underline marks the active side.
4. Promo strip or editorial content.
5. Tab bar, or pinned auth buttons when signed out on the wide layout.

Search stays available at the top of Shop. It is the entry to text, image, and barcode search.

### 2.3 Stack behavior (recommended)

Each tab keeps its own navigation stack. Tapping the active tab again scrolls that stack to top. Deep links from push notifications open the matching product, collection, order, or seasonal screen inside the right tab.

Back: system back / swipe on pushed screens. Do not invent a hamburger menu. None is visible.

---

## 3. Screens

### 3.1 Shop home

**Purpose:** start browsing, surface the current offer, and route into categories or a sub-line.

**Observed, current phone, primary brand selected** (`iphone-02.jpg`):
1. Title "Shop".
2. Search field, placeholder "Search by text, images, or barcodes".
3. Brand switcher, primary side underlined.
4. Short promo strip: shipping offer, small caps, warm paper background.
5. Two-column grid of tall editorial tiles. Visible labels: What's New, Best Sellers, Clothes, Activewear. A further row peeks below, so the grid scrolls.
6. Bottom tab bar.

**Observed, current phone, sub-line selected** (`iphone-03.jpg`, `iphone-05.jpg`):
- Same chrome.
- Underline moves to the right-hand label.
- Content becomes a full-bleed editorial image with centered overlay type, instead of the category grid.
- One state is an app-only collection preview: small caps eyebrow over a large script headline.

**Observed, wide signed-out home, Dec 25** (`matthew-app-home.png`):
1. Top segmented tabs, Shop selected.
2. Search field.
3. Brand switcher.
4. Wide holiday promo banner: eyebrow, large offer headline, threshold line, small regional qualifier, pause control at the lower right.
5. Full-bleed dark hero: script eyebrow "App Early Access", supporting line, very large offer, "sale styles" line.
6. A sliver of the next content on the right edge, which suggests a horizontal carousel or a peek of the next panel. Not confirmed as a specific carousel.
7. Pinned bottom pair: Sign In (filled) and Create An Account (light).

**Interactions:**
- Tap a category tile → collection listing.
- Tap the promo strip or hero → the offer's collection, sale, or perks page.
- Tap the inactive brand label → swap the Shop content without leaving the tab.
- Pause control → stop banner motion. Required if a banner auto-rotates.
- Sign In / Create An Account → account auth.

**Organic Truth Shop home, top to bottom:**
1. Gold fire-O mark, small, plus screen title.
2. Search field.
3. Optional edit switcher only if we have a real second edit (for example Apparel / Home). Do not invent a sub-brand to imitate theirs. If there is no second edit, omit the switcher and use one wordmark.
4. Promo strip from the campaign metaobject.
5. Hero.
6. Two-column category tiles from published collections: New Arrivals, Best Sellers, and the strongest live niches (boho apparel, jewelry, bath and body, garden, home decor, maternity). Labels are ours.
7. Horizontal product rails lower on the scroll: New Arrivals, then a seasonal rail. Rails are recommended, not visible in the cropped screenshots.
8. Tabs, plus pinned auth buttons when signed out.

**Empty / error:** if a collection tile's collection is unpublished or empty, hide the tile. If the catalog fails to load, show a calm retry on ivory, not a blank screen.

### 3.2 Seasonal tab (Holiday / Trending / For You)

**Purpose:** a merchandising destination that changes with the season.

**Observed:** the label changes. The contents of this tab are **not** shown in the public screenshots.

**Recommended Organic Truth behavior:**
- Header uses the current seasonal label.
- Hero for the active campaign, then a product grid for the linked collection.
- Driven by one metaobject: label, start, end, hero image, headline, collection handle, optional perk text.
- If the campaign ends and none is next, show Trending: best sellers plus new arrivals.
- Halloween products stay purchasable year-round in the catalog, but they are not the seasonal-tab spotlight outside Halloween season.
- Christmas-only items can be featured only while that campaign is active.

### 3.3 Search

**Observed entry:**
- Current placeholder: "Search by text, images, or barcodes".
- Older iPad search placeholder was just "Search", with a barcode icon at the right end of the field.
- Release notes for 26.11.2: Siri can search the app. Optional for us, not v1.

**Not observed:** the results screen, the camera screen, or the image-picker.

**Recommended Organic Truth search behaviors:**

| Mode | Entry | Behavior |
| --- | --- | --- |
| Text | Tap field, type | Debounced Storefront search. Show recent searches and suggested collections before typing. Results are a 2-column product grid with filter and sort. |
| Barcode | Barcode control, or the barcode mention in the placeholder | Camera permission, scan a product barcode, look up the variant by barcode via Storefront API, open the product. No match: "No product found for this code" plus a text-search fallback. |
| Image | Image control | Phase 2. User picks or takes a photo. Match against embeddings of **our own** product photos. Show nearest products. Do not send shopper photos to a new paid service without approval. |

**Results listing (recommended, supported by reviews mentioning filters):**
- Filter sheet: availability, size, color, price, product type.
- An "available" / in-stock filter must actually hide sold-out items. Public reviews complain when it does not.
- Sort: featured, newest, price low to high, price high to low.
- Sold-out products may appear in results but must be labeled sold out and not addable.

**Empty:** no results → short message, spelling suggestion if available, and links to New Arrivals and Best Sellers.
**Signed out:** search works fully without an account.

### 3.4 Collection listing (not shown publicly)

**Recommended:**
- Title, product count, filter and sort.
- Two-column grid on phone, three or four on wide layouts.
- Card: image, optional second image on press or swipe, title, price, compare-at price if on sale, wishlist heart.
- Sold out: muted image plus "Sold out".
- Pagination or infinite scroll via Storefront cursors.
- Empty collection: "Nothing here right now" and a link back to Shop.

### 3.5 Product detail (not shown publicly)

Public signals only: product reviews exist; size availability can change during checkout; barcode lookup historically opened product information.

**Recommended Organic Truth product detail, top to bottom:**
1. Image gallery, swipeable, pinch to zoom.
2. Title, price, compare-at price.
3. Color swatches, then size options. Unavailable variants disabled, not hidden.
4. Wishlist heart.
5. Add to Bag. Disabled when the selected variant is sold out.
6. Description, details, shipping and returns summary.
7. Reviews, if the store has them.
8. "You may also like" rail.

Disclaimer line on health, wellness, beauty, and similar items, in plain language. Never imply FDA approval, cures, or treatment. Do not use "organic" as a product claim unless a valid certificate is on file.

### 3.6 Wishlist

**Observed:** a top-level Wishlist destination with a heart icon, on phone and wide layouts. Contents are not shown.

**Recommended:**
- Grid of saved products, same card as listings, with remove.
- Tap opens product detail. If a size is required, choose it before Add to Bag.
- Guest wishlist stored on device. After sign-in, merge into a customer metafield and keep them in sync.
- Signed-out empty: "Save pieces you love" plus Sign In, and browsing still allowed.
- Signed-in empty: same invitation, no sign-in prompt.
- If a saved item sells out, keep it, mark Sold out, and do not offer Add to Bag. Optional back-in-stock notify, tied to push permission.

### 3.7 Bag and checkout

**Observed:** Bag is a primary destination in the current layout. Older iPad put a bag icon with a count badge in the top-right header. Bag contents and checkout are not shown.

**Public review signals:** checkout can include Apple Pay and PayPal; items can sell out during checkout; promo codes exist.

**Recommended flow:**
1. Bag lists line items: image, title, variant, price, quantity stepper, remove, move to wishlist.
2. Subtotal. If an app shipping perk is actually configured in Shopify, show progress toward its threshold. Do not display a $150 express-shipping promise unless Matthew has approved that offer and it exists as a real discount or shipping rule.
3. Checkout button opens Shopify Checkout Sheet Kit, including Shop Pay. Do not build a custom card form.
4. Before opening checkout, refresh cart lines. If a variant sold out, say so and keep the shopper in the bag.
5. After purchase, show confirmation and route to Account → Orders when signed in.

**Empty bag:** "Your bag is empty" and a button to Shop or New Arrivals.
**Signed out:** guest checkout is allowed. Offer sign-in, do not require it.

### 3.8 Account and orders

**Observed signed-out state (wide home):** pinned Sign In and Create An Account across the bottom of the home screen, over the hero. Sign In is the filled primary button; Create An Account is the quieter secondary button.

Phone App Store shots do not show those pinned buttons. They may be signed-in captures, or the prompt may live on the Account tab. Do not assume the pinned bar appears on every device.

**Recommended Account:**

Signed out:
- Short welcome.
- Sign In and Create Account.
- Links that do not need an account: shipping and returns, contact, notification settings prompt.

Signed in, via Customer Account API:
- Greeting.
- Orders: list, order detail, fulfillment status, tracking link.
- Addresses.
- Wishlist shortcut.
- Notification preferences.
- Sign out.

**Orders:** public reviews mention order history, tracking, and returns, including a return QR code. v1 should show order history and tracking. Returns can link to the store's return flow rather than rebuilding labels in v1.

**Empty orders:** "No orders yet" and a Shop button.

### 3.9 Perks and early access

**Observed offers, described as behavior, not copy to reuse:**
- App-only free express shipping above a $150 order threshold. Regional qualifier visible: "US ONLY" on the Dec 25 banner; an older iPad banner said US and AUS only.
- App early access to an extra discount on sale styles, shown as a full-bleed hero on Dec 25.
- App-only collection preview.
- App Store marketing panel text says perks include early sale access and collection previews.
- Older iPad home also promoted free shipping and returns, plus the express-shipping threshold.

**Mechanics we can infer, not prove:**
- These messages are campaign content. They change by season and device creative.
- Early access implies either an app-only presentation of a sale, or a gate. The screenshots do not show whether a sign-in or a code is required.
- A pause icon means at least one promo is timed or animated.

**Organic Truth rules:**
- Perks content is remote: metaobject with title, body, image, link, start, end, and audience.
- Do not promise app-only discounts or express shipping unless the offer is real in Shopify and Matthew has approved it.
- If an early-access collection is used later, gate it with a customer tag or a published-at window, and explain the gate in plain language.
- A Perks page can list current app benefits and link to the matching collection. Keep claims accurate.

### 3.10 Notifications and in-app messages

**Observed:** App Store push panel shows a lock-screen notification about best styles being back in stock. Listing copy asks shoppers to enable push for order status, sales, promotions, and new collections. Marketing caption also mentions app-exclusive sales, restocks, new arrivals, and local events.

**Recommended:**
- Ask for notification permission in context, after a shopper saves a sold-out item or places an order, not on first launch.
- Push types: order status, back in stock, new arrivals, seasonal launch. Deep-link to the relevant screen.
- In-app message or banner slot for campaigns, controlled by the same metaobject dates.
- No supplier names in customer-facing order messages.
- Local events are not an Organic Truth requirement.

---

## 4. Promo and hero patterns

Use these as structure, with our own art and words.

1. **Thin offer strip.** One line or two, small caps plus a short offer, sits under the brand row. Tappable.
2. **Wide campaign banner.** Eyebrow, large offer, qualifier, optional pause control. Used for shipping or seasonal urgency.
3. **Full-bleed editorial hero.** Photograph fills the width. Centered overlay type: small eyebrow, large headline, short supporting line. Used for early access and collection previews.
4. **Category tiles.** Two columns, tall photos, centered label over the image, narrow gutters.
5. **Peek.** A next panel slightly visible at the edge invites a horizontal swipe. Confirm with a screen recording before treating it as required.

Motion: slow, optional, pausable. Respect Reduce Motion.

---

## 5. Visual patterns, described generically

Do not reproduce their typefaces, logo, or decorative borders.

- **Imagery first.** Large fashion photographs carry the page. UI chrome is quiet and light.
- **Background.** Warm off-white, not stark gray.
- **Hierarchy.** Small centered screen title. Search is a soft rounded field. Category labels are light, centered, and sit on the photo. Offer headlines are much larger than supporting lines. A script or italic style is used for editorial eyebrows; a clean sans is used for navigation and utility text.
- **Spacing.** Tight gutters between category tiles. Generous space around headlines. Full-bleed heroes ignore side margins.
- **Controls.** Rounded search field. Pill tab bar on phone. Capsule selected state on the wide top tabs. Primary auth button filled; secondary auth button pale.
- **Accent.** Their visible promo accent includes a strong pink/magenta on the signed-out primary button and a magenta underline on the brand switcher. Organic Truth uses copper and rose-gold instead.
- **Overlay text.** White or light type on photography, with enough contrast. Dark heroes use light type.

### Organic Truth visual system

| Token | Use |
| --- | --- |
| Ivory #FAF7F2 | App background |
| Linen #F3EDE4 | Search field, secondary surfaces |
| Sand #E6DDD1 | Dividers, secondary button fill |
| Espresso #29251F | Primary text, icons |
| Copper #8A4526 | Primary buttons, selected tab, links |
| Rose-gold #C08A64 | Accents, underline, wishlist active |
| Cormorant | Headings, hero headlines, category labels |
| Instrument Sans | Body, tabs, buttons, prices, search |
| Gold fire-O logo | Header mark and app icon direction |

UI copy rules: brand name **Organic Truth**. Never "Detroit". Never describe the store as a women's store. No "LLC" in the UI. Michigan is fine as brand story, not as a product claim. Say "ships internationally" if shipping reach is mentioned, never "ships worldwide". No medical claims. No unverified organic claims.

---

## 6. Mapping: Free People pattern → Organic Truth implementation

| Free People pattern (visible behavior) | Organic Truth implementation |
| --- | --- |
| Five destinations: Shop, seasonal slot, Wishlist, Bag, Account | Expo Router tabs with the same five roles. Seasonal label from a metaobject. |
| Phone bottom pill tab bar; wide layout top segmented tabs | Bottom tabs on compact width; top segmented control on tablet/wide. |
| Seasonal slot labeled Trending, For You, or Holiday | Metaobject label. Winter now; Valentine's on its start date; otherwise Trending. |
| Search field advertising text, images, and barcodes | Storefront `search` for text. `expo-camera` barcode lookup by variant barcode. Image search in phase 2 using embeddings of our product photos. |
| Siri search mentioned in release notes | Out of scope for v1. |
| Brand switcher between a main line and a sub-line | Omit unless Organic Truth has a real second edit. If added, it swaps collection sets, with our own labels. |
| Promo strip and full-bleed hero | Campaign metaobjects: image, eyebrow, headline, link, start, end. Rendered with our photos and type. |
| Pause control on a moving banner | If auto-advance is used, include pause and honor Reduce Motion. |
| Two-column category tiles | Published Shopify collections with strong search names, cover images, and live status. |
| App-only shipping and early-access heroes | Show only approved, real offers. Otherwise use seasonal editorial heroes without a discount claim. |
| App-only collection preview | Optional collection with a start date. Gate only if Matthew approves an early-access rule. |
| Wishlist heart destination | Local storage for guests; Customer Account metafield after sign-in; merge on login. |
| Bag destination, older header bag badge | Storefront Cart API. Badge count on the Bag tab. |
| Checkout, Apple Pay / PayPal mentioned in reviews | Shopify Checkout Sheet Kit and Shop Pay. Do not rebuild payments. |
| Pinned Sign In / Create An Account when signed out | Same pattern on signed-out home and Account, using copper primary and sand secondary buttons. |
| Account, orders, tracking, returns | Customer Account API for profile, orders, and tracking. Returns link out in v1. |
| Push for orders, restocks, sales, new arrivals | Expo Notifications. Permission requested in context. |
| Listing filters, including availability | Storefront search/collection filters. In-stock filter must exclude sold-out items. |
| Editorial photo-led layout | Our product and lifestyle photography only. |
| Their logo, script, pink accent, holiday illustrations | Gold fire-O, Cormorant, Instrument Sans, copper and rose-gold. |

---

## 7. Build order suggestion

1. Shell: tabs, theme tokens, logo, search field.
2. Shop home from Storefront collections and campaign metaobjects.
3. Collection grid, product detail, text search, barcode search.
4. Bag and Checkout Sheet Kit.
5. Customer Account sign-in, orders, wishlist sync.
6. Seasonal tab scheduling and push.
7. Image search later.

Signed-out, empty, sold-out, and error states are part of each screen, not a later polish pass.

---

## 8. Reference files (do not ship)

- `refs/matthew/matthew-app-home.png` — signed-out wide home, Dec 25, 2026
- `refs/matthew/matthew-appstore-open.png` — Mac App Store listing, Open
- `refs/matthew/matthew-earlier-2.png` — Mac App Store listing, Get
- `refs/matthew/matthew-earlier-1.png` — website footer, not the app
- `refs/appstore/iphone-01-hero.jpg` through `iphone-06.jpg`
- `refs/appstore/ipad-1-hero.jpg`, `ipad-2-shipping.jpg`, `ipad-3-movement.jpg`, `ipad-3-classes.jpg`, `ipad-4-perks.jpg`, `ipad-5-push.jpg`
- `refs/hf-vision-notes.md` — model notes, with the errors noted above
- `refs/itunes-lookup.json` — public lookup metadata
