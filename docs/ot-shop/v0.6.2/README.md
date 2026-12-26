# v0.6.2 simulator snapshots

This folder holds the iOS Simulator screenshots for app version `0.6.2`.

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
- Welcome
- Notification prompt

Generate them on a Mac with a booted simulator and the week 6 build installed:

```bash
cd apps/ot-shop
npm run snapshots
```

The script archives the previous `.app` or `.apk` when you pass `--artifact`, runs the Maestro screenshot flows, copies whatever PNGs were collected into this folder, and writes `index.txt`. A failed flow still copies the screenshots and marks the index.

The cloud agent environment has no iOS Simulator, so this folder starts with this README only. The next Mac simulator run supplies the images for `0.6.2`.
