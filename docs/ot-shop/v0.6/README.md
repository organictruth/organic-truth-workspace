# v0.6.0 simulator snapshots

This folder holds the iOS Simulator screenshots for app version `0.6.0`.

Expected screens:

- Shop
- Seasonal
- Collection
- Product detail
- Search
- Bag
- Checkout handoff
- Signed-out Account
- Wishlist
- Web-only handoff

Generate them on a Mac with a booted simulator and the week 6 build installed:

```bash
cd apps/ot-shop
npm run snapshots
```

The script archives the previous `.app` or `.apk` when you pass `--artifact`, runs the Maestro screenshot flows, and copies the PNGs here.

The cloud agent environment has no iOS Simulator, so this folder starts with this README only. Matthew's Mac run supplies the images for `0.6.0`. Future versions use `docs/ot-shop/v<version>/` the same way.
