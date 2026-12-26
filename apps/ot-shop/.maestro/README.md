# Maestro flows

Free e2e for the Organic Truth app. Maestro talks to the accessibility tree, so keep labels and `testID`s in place.

Week 1 flows cover tabs, account, and the web-only product handoff. Week 2 adds collection browse, search with filters, PDP, and barcode not-found. Week 3 adds add-to-bag and checkout handoff. Week 4 adds sign-in entry, orders entry, and wishlist save. Week 5 adds seasonal, notification priming, and perk flows. Week 6 adds account-deletion entry and the post-add-to-bag notification prompt. Real hosted login is covered by `docs/ot-shop/MANUAL_AUTH_TEST.md`. The checkout flow returns to the bag and does not place an order. The same YAML runs on iOS and Android because Maestro uses the accessibility tree and the shared app id `shop.organictruth.app`.

```bash
# Rebuild after native changes. The e2e-test profile sets EXPO_PUBLIC_OT_E2E=1.
# Flows also pass launch arguments:
#   otE2E: true
#   otShowPrompts: true   # only welcome.yml and notifications-prompt.yml
maestro test .maestro
npm run qa:screenshots
```

Maestro `-e` sets flow variables. It does not pass launch arguments into the app. The app reads `otE2E` and `otShowPrompts` from `launchApp.arguments`.

Device install steps, including the free iPhone build and the manual iPhone checklist, are in [`docs/ot-shop/DEVICE_TESTING.md`](../../../docs/ot-shop/DEVICE_TESTING.md). Maestro runs on Android phones over USB and on the iOS Simulator. It does not support physical iPhones. `qa:screenshots` copies Maestro PNGs into `qa-screenshots/latest/` and does not upload them.

Later weeks add checkout handoff, sign-in, and orders once those screens are real.
