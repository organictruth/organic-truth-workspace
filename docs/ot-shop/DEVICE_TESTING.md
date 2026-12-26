# Device testing

These steps are for real phones and the iOS Simulator. They have not been run on a device in this environment yet. Follow them in order.

App id: `shop.organictruth.app`

The free paths below do not need a paid Apple Developer Program membership or a Google Play account.

## Backup before install

Before installing a new `.app` or `.apk` on a simulator or device, archive the build that is already there:

```bash
cd apps/ot-shop
node scripts/archive-build.mjs path/to/OrganicTruth.app
# or
node scripts/archive-build.mjs path/to/app.apk
```

`npm run snapshots -- --artifact path/to/OrganicTruth.app` does the same archive step first. Archives go to `artifacts/v<version>/<timestamp>/` and stay local.

## Before you start

1. Use the week 6 branch.
2. In `apps/ot-shop`, run `npm ci`.
3. Put the Headless public Storefront token in gitignored `.env` as `EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN`. Production and remote-config reads need it.
4. Install Maestro from [Maestro docs](https://docs.maestro.dev/getting-started/installing-maestro).

Development builds need `expo-dev-client`, which is already in the app. After the native app is installed, start Metro with `npx expo start` and open the development build.

## a. Android phone, APK, and Maestro over USB

This path sideloads an APK. It does not need a Play account.

1. On the phone, open Settings, then Developer options, and turn on USB debugging.
2. Connect the phone with USB and accept the debugging prompt.
3. Confirm the computer sees it:

```bash
adb devices
```

4. Build an internal APK. From `apps/ot-shop`:

```bash
eas build -p android --profile device-android
```

`device-android` is a development-client build, internal distribution, live catalog, and an APK. EAS `developmentClient: true` produces a debug APK. `android.buildType: "apk"` is also set so the profile stays an APK if that flag changes.

5. Download the APK from the EAS build page and install it:

```bash
adb install -r path/to/organic-truth.apk
```

6. Start the bundler and open the app on the phone:

```bash
npx expo start
```

7. Run the Maestro suite:

```bash
maestro test .maestro
```

Each flow launches with `clearState: true` and `arguments.otE2E: true`. That hides the welcome sheet and the push pre-prompt. `welcome.yml` passes `otShowWelcome: true`. `notifications-prompt.yml` passes `otShowPushPrompt: true`. Those flags are independent. `otShowPrompts: true` still shows both. Maestro `-e` only sets flow variables. It does not reach the app. Rebuild the simulator or device app after pulling this change, because `react-native-launch-arguments` is a native module. The `e2e-test` profile also sets `EXPO_PUBLIC_OT_E2E=1`.

Maestro finds a USB Android phone automatically when USB debugging is on. The app must already be installed.

Deep-link flows wait for `shop-screen` before `openLink`. The app also buffers a link that arrives while it is still starting.

Themed icons: on a real Pixel, open Wallpaper & style, then Themed icons or Minimal, and confirm Organic Truth becomes a single-color mark. The adaptive icon XML includes a `<monochrome>` layer. A headless Pixel emulator on API 37 left this app full-color while Google apps changed, so confirm the result on a physical Pixel before treating that emulator result as a packaging failure.

`npm run snapshots -- --out /path/outside/the/repo` writes the copied screenshots outside the repository.

8. Collect screenshots for visual review. Nothing is uploaded:

```bash
npm run qa:screenshots
```

Screenshots land in `qa-screenshots/latest/`.

Local alternative, with Android Studio installed:

```bash
npx expo run:android --device
```

## b. iPhone with a free Apple Account and Xcode

A free Apple Account can install a development build from Xcode on your own iPhone. It cannot use TestFlight, push notifications, Apple Pay, or associated domains.

Apple Personal Team limits, from Apple's developer account help:

- Provisioning profiles expire 7 days after they are issued. After that the app stops opening. Rebuild and reinstall from Xcode.
- Up to 10 App IDs, each expiring after 7 days.
- Up to 3 devices, each expiring after 7 days.
- Up to 3 apps on each device.

Use an Apple Silicon Mac with Xcode.

1. Sign in to Xcode with the free Apple Account. Xcode shows it as a Personal Team.
2. Connect the iPhone, unlock it, and tap Trust.
3. Turn on Developer Mode: Settings, Privacy & Security, Developer Mode. Restart when asked.
4. From `apps/ot-shop`, set the free-team switch and generate the iOS project:

```bash
export OT_FREE_APPLE_TEAM=1
export EXPO_PUBLIC_OT_FREE_APPLE_TEAM=1
export EXPO_PUBLIC_APPLE_PAY_MERCHANT_ID=
npx expo prebuild --clean -p ios --no-install
cd ios
pod install
cd ..
```

If `expo prebuild` fails during its automatic `pod install` with `spawn pod ENOENT`, CocoaPods is installed in a user-local Ruby environment that is not on PATH. Use `--no-install`, then run `pod install` from `ios/` with that Ruby bin directory on PATH. For example:

```bash
export PATH="$HOME/.gem/ruby/3.3.0/bin:$PATH"
cd ios
pod install
```

Replace the Ruby version with the one that owns your `pod` binary (`gem env` or `which pod`).

`OT_FREE_APPLE_TEAM=1` sets `enableRemoteNotifications` to false, so the `expo-notifications` plugin does not add `aps-environment`. It also clears associated domains and the Apple Pay merchant ID. The app hides the push prompt and wallet buttons. Checkout still opens the Checkout Sheet.

5. Build and install on the phone:

```bash
npx expo run:ios --device
```

Or open `ios/*.xcworkspace` in Xcode, select the Personal Team under Signing & Capabilities, choose the iPhone, and press Run.

6. If iOS says the developer is untrusted, open Settings, General, VPN & Device Management, and trust the Apple Account.
7. Keep Metro running with `npx expo start` if the build is a development client.
8. After 7 days, repeat the build and install.

The `device-ios-free` EAS profile carries the same env switch. A free Personal Team still signs the iPhone build locally in Xcode. EAS cloud iOS device builds need Apple Developer Program credentials.

Maestro does not support a physical iPhone. Use the manual checklist in section d.

## c. Maestro on the iOS Simulator

Keep the existing `e2e-test` profile for this. It builds an iOS Simulator app and does not need device credentials.

1. On a Mac, install Xcode and the iOS Simulator.
2. Build the simulator app:

```bash
eas build -p ios --profile e2e-test
```

Or locally:

```bash
npx expo prebuild -p ios --no-install
cd ios
pod install
cd ..
npx expo run:ios
```

Use `--no-install` when CocoaPods lives in a user-local Ruby env and `expo prebuild` fails with `spawn pod ENOENT`. Then run `pod install` with that Ruby bin directory on PATH.

Signed simulator and device builds include the keychain entitlement SecureStore needs. An unsigned Release simulator build can fail `setValueWithKeyAsync` with "A required entitlement is not present." The app keeps the bag in memory, falls back to local storage, logs the failure quietly, and does not show that native error on Bag.

3. Boot a simulator, install the rebuilt app, and run:

```bash
cd apps/ot-shop
maestro test .maestro
npm run qa:screenshots
```

The flows pass `otE2E: true` on launch. `welcome.yml` passes `otShowWelcome: true`. `notifications-prompt.yml` passes `otShowPushPrompt: true`. Do not rely on `maestro test -e`, because that flag does not become an app launch argument.

The simulator build keeps remote notifications enabled unless `OT_FREE_APPLE_TEAM=1` is set. The notification prompt flow expects **Stay close to the shop** after the first add to bag.

On iOS 26 and later, system Dark Mode does not by itself change the Home Screen icon. `simctl ui appearance dark` can leave the light icon in place even when `Assets.car` contains a dark rendition. To verify the dark icon, touch and hold the Home Screen, tap Edit, tap Customize, then tap Dark. Auto switches the icon with Dark Mode. Clear and Tinted are in the same Customize panel.

## d. Manual iPhone checklist

Maestro does not drive a physical iPhone. After the free-team build is installed, check these by hand:

1. Shop loads live products, collections, and the current seasonal hero.
2. Search for `soap` and open a product.
3. Add a piece to the bag. The push prompt does not appear on the free-team build.
4. Open Bag. Shop Pay and Apple Pay buttons are hidden. Checkout opens the Checkout Sheet. Do not place an order unless you intend to.
5. Seasonal shows the current season and products, or the bundled fallback. It is not an empty tab.
6. Wishlist saves a piece on the device.
7. Account shows Sign In, Privacy policy, and account deletion on the web.
8. Barcode screen asks for camera permission and can open search if the camera is unavailable.
9. Turn on VoiceOver and move through Shop, product, bag, and account.
10. Set Dynamic Type to the largest size and confirm titles and buttons remain usable.
11. Repeat the layout check on an iPad if one is available. Width 768 and up uses the top segmented control.

Record pass or fail in [`QA_REPORT.md`](./QA_REPORT.md).

## e. After Apple and Google enrollment

Do this after the Apple Developer Program and Google Play accounts exist.

1. iOS: create a production or preview build and upload it to TestFlight. Install from TestFlight on a real iPhone.
2. Android: upload the production app bundle to Play internal testing and install from the internal track.
3. On a real iPhone from TestFlight, allow notifications and confirm a test push opens the right screen.
4. On that same iPhone, confirm Shop Pay and Apple Pay buttons appear when the Storefront token and `EXPO_PUBLIC_APPLE_PAY_MERCHANT_ID` are set. Checkout Sheet remains available if a wallet button fails.
5. Re-run the manual checklist on the TestFlight build, including VoiceOver and Dynamic Type.

## Optional cloud device farms

These are later options. They are not required for the week 6 device pass.

- BrowserStack App Automate can run Maestro on real Android and iOS devices.
- Firebase Test Lab is Android-only and does not run Maestro. Use it only for Android instrumentation or Robo checks, not for this Maestro suite.
