#!/usr/bin/env python3
"""Generate original placeholder stills for mock catalog mode."""

from __future__ import annotations

import math
import os
import struct
import zlib

OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "mock")


def write_png(path: str, width: int, height: int, pixel) -> None:
    raw = bytearray()
    for y in range(height):
        raw.append(0)
        for x in range(width):
            raw.extend(pixel(x, y, width, height))

    def chunk(tag: bytes, data: bytes) -> bytes:
        return (
            struct.pack(">I", len(data))
            + tag
            + data
            + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
        )

    ihdr = struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)
    png = (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", ihdr)
        + chunk(b"IDAT", zlib.compress(bytes(raw), 9))
        + chunk(b"IEND", b"")
    )
    with open(path, "wb") as handle:
        handle.write(png)


def clamp(value: float) -> int:
    return max(0, min(255, int(value)))


def mix(a, b, t):
    return tuple(clamp(a[i] + (b[i] - a[i]) * t) for i in range(3))


IVORY = (250, 247, 242)
LINEN = (243, 237, 228)
SAND = (230, 221, 209)
ESPRESSO = (41, 37, 31)
COPPER = (138, 69, 38)
ROSE = (192, 138, 100)


def grain(x, y, base, amp=6):
    n = ((x * 374761393 + y * 668265263) ^ (x * y * 1274126177)) & 255
    delta = (n / 255.0 - 0.5) * amp
    return tuple(clamp(channel + delta) for channel in base)


def hero(x, y, w, h):
    base = mix(LINEN, SAND, (y / h) * 0.85)
    dist = math.hypot((x - w * 0.72) / w, (y - h * 0.28) / h)
    base = mix(base, IVORY, max(0, 1 - dist * 1.6) * 0.55)
    if 0.18 * w < x < 0.46 * w and 0.42 * h < y < 0.78 * h:
        base = mix(base, ROSE, 0.35)
    if 0.50 * w < x < 0.78 * w and 0.50 * h < y < 0.82 * h:
        base = mix(base, COPPER, 0.22)
    return grain(x, y, base, 5)


def product(palette):
    def pixel(x, y, w, h):
        base = mix(palette[0], palette[1], y / h)
        nx = (x / w - 0.5) * 2
        ny = (y / h - 0.52) * 2
        radius = math.hypot(nx * 0.9, ny * 1.15)
        if radius < 0.42:
            shade = 0.15 + 0.35 * (1 - radius / 0.42)
            base = mix(palette[2], palette[3], shade)
        elif radius < 0.48:
            base = mix(base, palette[3], 0.25)
        return grain(x, y, base, 4)

    return pixel


def collection(palette):
    def pixel(x, y, w, h):
        base = mix(palette[0], palette[1], x / w)
        if abs((y / h) - 0.62) < 0.08:
            base = mix(base, palette[2], 0.4)
        return grain(x, y, base, 5)

    return pixel


def main() -> None:
    os.makedirs(OUT, exist_ok=True)
    write_png(os.path.join(OUT, "hero-example.png"), 1200, 1500, hero)
    products = {
        "example-linen-throw.png": (LINEN, SAND, (214, 196, 176), COPPER),
        "example-stoneware-mug.png": (IVORY, LINEN, SAND, ROSE),
        "example-cedar-tray.png": (SAND, LINEN, ROSE, ESPRESSO),
        "example-wool-scarf.png": (LINEN, IVORY, ROSE, COPPER),
        "example-brass-candlestick.png": (IVORY, SAND, COPPER, ROSE),
        "example-cotton-tote.png": (SAND, LINEN, (196, 176, 154), ESPRESSO),
        "example-glass-carafe.png": (IVORY, LINEN, (210, 214, 208), ROSE),
        "example-oak-board.png": (LINEN, SAND, (168, 132, 96), COPPER),
    }
    for name, palette in products.items():
        write_png(os.path.join(OUT, name), 900, 1120, product(palette))
    collections = {
        "example-home.png": (LINEN, SAND, ROSE),
        "example-table.png": (IVORY, LINEN, COPPER),
        "example-wear.png": (SAND, LINEN, ROSE),
        "example-winter.png": (LINEN, (220, 214, 206), ESPRESSO),
        "example-valentines.png": (IVORY, (236, 214, 206), COPPER),
    }
    for name, palette in collections.items():
        write_png(os.path.join(OUT, name), 1000, 700, collection(palette))


if __name__ == "__main__":
    main()
