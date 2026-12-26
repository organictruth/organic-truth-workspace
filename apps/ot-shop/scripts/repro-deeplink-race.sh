#!/usr/bin/env bash
# Reproduce the Android launch race that dropped product links on 0.6.6.
#
# Install a freshly built 0.6.13 APK first. A 0.6.6 APK cannot contain
# the native intent holder, so this script will still land on Shop.
#
# Expected result on 0.6.13: after 5 seconds the product page is visible and the
# Welcome sheet is not. On 0.6.6 the Welcome sheet stays over Shop.
# On a dev build, Metro or logcat should also print `[ot-shop] getLinkingURL`.
#
# Usage:
#   bash scripts/repro-deeplink-race.sh
#   bash scripts/repro-deeplink-race.sh 60

set -euo pipefail

DELAY_MS="${1:-60}"
PACKAGE="shop.organictruth.app"
ACTIVITY="${PACKAGE}/.MainActivity"
URL="shop.81841127734.app://product/botanical-soap-bar-set"

if ! command -v adb >/dev/null 2>&1; then
  echo "adb is required." >&2
  exit 1
fi

adb shell pm clear "${PACKAGE}"
adb shell am start -n "${ACTIVITY}"
python3 - "${DELAY_MS}" <<'PY'
import sys
import time
time.sleep(int(sys.argv[1]) / 1000)
PY
adb shell am start -a android.intent.action.VIEW -d "${URL}"
echo "Opened ${URL} ${DELAY_MS} ms after launch."
echo "Wait 5 seconds. Expect the Botanical Soap Bar Set product page, with no Welcome sheet."
