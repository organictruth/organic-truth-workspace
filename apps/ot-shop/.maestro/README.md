# Maestro flows

Free e2e for the Organic Truth app. Maestro talks to the accessibility tree, so keep labels and `testID`s in place.

Week 1 flows cover screens that exist now: browse/tabs, search, bag, account, and the web-only product handoff. The same YAML runs on iOS and Android because Maestro uses the accessibility tree and the shared app id `shop.organictruth.app`.

```bash
# After installing a simulator/dev build:
maestro test .maestro/
```

Later weeks add checkout handoff, sign-in, and orders once those screens are real.
