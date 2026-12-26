#!/usr/bin/env python3
"""Regenerate Organic Truth icons from the full transparent logo master.

Source of truth: assets/brand/logo-gold-fire-o-master.png.
The master is trimmed to its alpha bounds. Do not recolor or redraw it.

Layout:
- iOS marketing icon: logo height is 86% of the 1024 canvas, centered, on white.
- Android adaptive foreground: farthest opaque pixel sits at 0.326 of the canvas,
  just inside the 66% safe-zone circle.
- Optional Icon Composer shadow: a darker-gold copy of the logo, offset slightly
  down, at low opacity. It is off by default. Pass --with-shadow to include it.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
BRAND = ROOT / "assets" / "brand"
MASTER = BRAND / "logo-gold-fire-o-master.png"
ICON_BUNDLE = BRAND / "AppIcon.icon"

WHITE = (255, 255, 255)
ESPRESSO = (41, 37, 31)  # #29251F
SHADOW_GOLD = (138, 106, 48)
IOS_HEIGHT_FRACTION = 0.86
ANDROID_MAX_RADIUS = 0.326
WITH_SHADOW = "--with-shadow" in sys.argv


def load_master() -> Image.Image:
    image = Image.open(MASTER).convert("RGBA")
    box = image.getbbox()
    if not box:
        raise SystemExit("logo master has no visible pixels")
    return image.crop(box)


def fit_height(image: Image.Image, height: int) -> Image.Image:
    width, current_height = image.size
    scale = height / current_height
    return image.resize((round(width * scale), height), Image.LANCZOS)


def paste_centered(canvas: Image.Image, mark: Image.Image) -> None:
    canvas.alpha_composite(
        mark,
        ((canvas.width - mark.width) // 2, (canvas.height - mark.height) // 2),
    )


def compose_height(
    mark: Image.Image,
    background: tuple[int, int, int],
    size: int,
    fraction: float,
) -> Image.Image:
    canvas = Image.new("RGBA", (size, size), background + (255,))
    paste_centered(canvas, fit_height(mark, int(size * fraction)))
    return canvas


def max_radius(image: Image.Image) -> float:
    alpha = np.array(image)[:, :, 3]
    ys, xs = np.where(alpha >= 16)
    cx = (image.width - 1) / 2
    cy = (image.height - 1) / 2
    return float(np.sqrt((xs - cx) ** 2 + (ys - cy) ** 2).max())


def fit_safe_zone(mark: Image.Image, size: int, radius_fraction: float) -> Image.Image:
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    paste_centered(canvas, fit_height(mark, size))
    scale = (size * radius_fraction) / max_radius(canvas)
    fitted = mark.resize(
        (max(1, round(mark.width * scale * size / mark.height)), max(1, round(size * scale))),
        Image.LANCZOS,
    )
    # The height fit above used the untrimmed canvas height as a starting point.
    # Recompute from the master so the farthest pixel lands on the target radius.
    probe = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    paste_centered(probe, fitted)
    correction = (size * radius_fraction) / max_radius(probe)
    if abs(correction - 1) > 0.002:
        fitted = fitted.resize(
            (
                max(1, round(fitted.width * correction)),
                max(1, round(fitted.height * correction)),
            ),
            Image.LANCZOS,
        )
    return fitted


def monochrome(mark: Image.Image, color: tuple[int, int, int]) -> Image.Image:
    alpha = np.array(mark)[:, :, 3]
    out = np.zeros((*alpha.shape, 4), np.uint8)
    out[:, :, 0] = color[0]
    out[:, :, 1] = color[1]
    out[:, :, 2] = color[2]
    out[:, :, 3] = alpha
    return Image.fromarray(out)


def tinted(mark: Image.Image, tint: tuple[int, int, int] = (214, 160, 110)) -> Image.Image:
    gray = np.array(mark.convert("RGB").convert("L")) / 255.0
    alpha = np.array(mark)[:, :, 3]
    out = np.zeros((*gray.shape, 4), np.uint8)
    for index, channel in enumerate(tint):
        out[:, :, index] = (gray * channel).clip(0, 255)
    out[:, :, 3] = alpha
    return Image.fromarray(out)


def shadow_layer(mark: Image.Image) -> Image.Image:
    alpha = np.array(mark)[:, :, 3]
    out = np.zeros((*alpha.shape, 4), np.uint8)
    out[:, :, 0] = SHADOW_GOLD[0]
    out[:, :, 1] = SHADOW_GOLD[1]
    out[:, :, 2] = SHADOW_GOLD[2]
    out[:, :, 3] = (alpha.astype(np.uint16) * 70 // 255).astype(np.uint8)
    return Image.fromarray(out)


def write_icon_bundle(mark: Image.Image) -> None:
    assets = ICON_BUNDLE / "Assets"
    assets.mkdir(parents=True, exist_ok=True)
    foreground = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
    paste_centered(foreground, fit_height(mark, int(1024 * IOS_HEIGHT_FRACTION)))
    foreground.save(assets / "logo.png")

    layers = []
    if WITH_SHADOW:
        shadow = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
        shadow_mark = fit_height(shadow_layer(mark), int(1024 * IOS_HEIGHT_FRACTION))
        shadow.alpha_composite(
            shadow_mark,
            ((1024 - shadow_mark.width) // 2, (1024 - shadow_mark.height) // 2 + 4),
        )
        shadow.save(assets / "logo-shadow.png")
        layers.append(
            {
                "glass": False,
                "hidden": False,
                "image-name": "logo-shadow.png",
                "name": "logo-shadow",
                "opacity": 1,
                "position": {"scale": 1, "translation-in-points": [0, 0]},
            }
        )
    layers.append(
        {
            "glass": False,
            "hidden": False,
            "image-name": "logo.png",
            "name": "logo",
            "opacity": 1,
            "position": {"scale": 1, "translation-in-points": [0, 0]},
        }
    )
    icon = {
        "fill-specializations": [
            {"value": {"solid": "srgb:1.00000,1.00000,1.00000,1.00000"}},
            {
                "appearance": "dark",
                "value": {"solid": "srgb:0.16078,0.14510,0.12157,1.00000"},
            },
        ],
        "groups": [
            {
                "layers": layers,
                "shadow": {"kind": "neutral", "opacity": 0.35},
                "specular": True,
            }
        ],
        "supported-platforms": {"squares": "shared"},
    }
    (ICON_BUNDLE / "icon.json").write_text(json.dumps(icon, indent=2) + "\n")


def main() -> None:
    mark = load_master()

    compose_height(mark, WHITE, 1024, IOS_HEIGHT_FRACTION).convert("RGB").save(
        BRAND / "ios-appstore-1024.png"
    )
    compose_height(mark, ESPRESSO, 1024, IOS_HEIGHT_FRACTION).convert("RGB").save(
        BRAND / "ios-icon-dark-1024.png"
    )

    tinted_canvas = Image.new("RGBA", (1024, 1024), (18, 16, 14, 255))
    paste_centered(tinted_canvas, fit_height(tinted(mark), int(1024 * IOS_HEIGHT_FRACTION)))
    tinted_canvas.convert("RGB").save(BRAND / "ios-icon-tinted-1024.png")

    foreground = Image.new("RGBA", (432, 432), (0, 0, 0, 0))
    paste_centered(foreground, fit_safe_zone(mark, 432, ANDROID_MAX_RADIUS))
    foreground.save(BRAND / "android-adaptive-foreground.png")

    mono = Image.new("RGBA", (432, 432), (0, 0, 0, 0))
    paste_centered(mono, fit_safe_zone(monochrome(mark, WHITE), 432, ANDROID_MAX_RADIUS))
    mono.save(BRAND / "android-monochrome.png")

    splash = fit_height(mark, 900)
    splash.save(BRAND / "splash-logo.png")

    # Android 12+ splash icon: 288 dp canvas, 192 dp visible circle.
    android_splash = Image.new("RGBA", (1152, 1152), (0, 0, 0, 0))
    paste_centered(android_splash, fit_safe_zone(mark, 1152, 0.32))
    android_splash.save(BRAND / "splash-android.png")

    compose_height(mark, WHITE, 48, 0.86).convert("RGB").save(BRAND / "favicon.png")

    write_icon_bundle(mark)
    print("Generated full-logo icons from", MASTER)
    print("Android foreground max radius", round(max_radius(foreground) / 432, 4))


if __name__ == "__main__":
    main()
