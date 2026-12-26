# Brand assets

Official gold fire-O logo exports. Do not recolor or redraw the mark.

| File | Use |
| --- | --- |
| `logo-gold-fire-o-master.png` | Full logo master and icon source of truth (2720×3360) |
| `logo-gold-fire-o-900w.png` | Large wordmark |
| `logo-gold-fire-o-520w.png` | Header wordmark |
| `logo-gold-fire-o-260w.png` | Compact header |
| `ios-appstore-1024.png` | Opaque 1024 iOS marketing icon on white |
| `ios-icon-dark-1024.png` | Dark appearance preview on espresso `#29251F` |
| `ios-icon-tinted-1024.png` | Tinted appearance preview |
| `AppIcon.icon/` | Icon Composer bundle used by `ios.icon` |
| `android-adaptive-foreground.png` | Android adaptive foreground |
| `android-monochrome.png` | Android themed-icon silhouette |
| `splash-logo.png` | Splash logo |
| `favicon.png` | Web favicon |

Regenerate the icon set from the master:

```bash
python3 scripts/icons/make_white.py
```

The generator trims the master to its alpha bounds. On iOS the logo fills 86% of the icon height. On Android the farthest foreground pixel sits at 0.326 of the canvas, just inside the 66% safe-zone circle.

An optional darker-gold shadow can sit behind the logo in the Icon Composer bundle. It is off by default. Pass `--with-shadow` only if the gold lettering looks faint on white at small sizes.
