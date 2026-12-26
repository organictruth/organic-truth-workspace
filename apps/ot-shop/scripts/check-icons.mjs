#!/usr/bin/env node
/**
 * Fail if the marketing icon has alpha, icon files are the wrong size,
 * or the Android adaptive foreground leaves the 66% safe-zone circle.
 */

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { inflateSync } from 'node:zlib';
import { Buffer } from 'node:buffer';

const root = process.cwd();
const failures = [];

function readPng(path) {
  const bytes = readFileSync(path);
  if (bytes.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') {
    throw new Error(`${path} is not a PNG`);
  }
  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idat = [];
  let hasTrns = false;
  while (offset < bytes.length) {
    const length = bytes.readUInt32BE(offset);
    const type = bytes.subarray(offset + 4, offset + 8).toString('ascii');
    const data = bytes.subarray(offset + 8, offset + 8 + length);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
    } else if (type === 'IDAT') {
      idat.push(data);
    } else if (type === 'tRNS') {
      hasTrns = true;
    } else if (type === 'IEND') {
      break;
    }
    offset += 12 + length;
  }
  return { width, height, bitDepth, colorType, hasTrns, idat: Buffer.concat(idat) };
}

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function decodeRgba(png) {
  if (png.bitDepth !== 8 || (png.colorType !== 2 && png.colorType !== 6)) {
    throw new Error('Only 8-bit RGB or RGBA PNGs are supported');
  }
  const channels = png.colorType === 6 ? 4 : 3;
  const stride = png.width * channels;
  const inflated = inflateSync(png.idat);
  const pixels = Buffer.alloc(png.height * stride);
  let src = 0;
  for (let y = 0; y < png.height; y += 1) {
    const filter = inflated[src];
    src += 1;
    for (let x = 0; x < stride; x += 1) {
      const raw = inflated[src];
      src += 1;
      const left = x >= channels ? pixels[y * stride + x - channels] : 0;
      const up = y > 0 ? pixels[(y - 1) * stride + x] : 0;
      const upLeft = y > 0 && x >= channels ? pixels[(y - 1) * stride + x - channels] : 0;
      let value = raw;
      if (filter === 1) value = (raw + left) & 255;
      else if (filter === 2) value = (raw + up) & 255;
      else if (filter === 3) value = (raw + Math.floor((left + up) / 2)) & 255;
      else if (filter === 4) value = (raw + paeth(left, up, upLeft)) & 255;
      else if (filter !== 0) throw new Error(`Unsupported PNG filter ${filter}`);
      pixels[y * stride + x] = value;
    }
  }
  return { pixels, channels };
}

function expectFile(relative, width, height) {
  const path = join(root, relative);
  if (!existsSync(path)) {
    failures.push(`${relative} is missing`);
    return null;
  }
  const png = readPng(path);
  if (png.width !== width || png.height !== height) {
    failures.push(
      `${relative} is ${png.width}x${png.height}, expected ${width}x${height}`,
    );
  }
  return png;
}

const marketing = expectFile('assets/brand/ios-appstore-1024.png', 1024, 1024);
if (marketing) {
  if (marketing.colorType !== 2 || marketing.hasTrns) {
    failures.push('iOS 1024 marketing icon must be opaque RGB with no alpha channel');
  } else {
    const { pixels, channels } = decodeRgba(marketing);
    if (channels !== 3) {
      failures.push('iOS 1024 marketing icon must be opaque RGB with no alpha channel');
    }
    void pixels;
  }
}

expectFile('assets/brand/logo-gold-fire-o-master.png', 2720, 3360);
expectFile('assets/brand/ios-icon-dark-1024.png', 1024, 1024);
expectFile('assets/brand/ios-icon-tinted-1024.png', 1024, 1024);
expectFile('assets/brand/android-adaptive-foreground.png', 432, 432);
expectFile('assets/brand/android-monochrome.png', 432, 432);
expectFile('assets/brand/splash-logo.png', 720, 900);
expectFile('assets/brand/splash-android.png', 1152, 1152);

const iconJson = join(root, 'assets/brand/AppIcon.icon/icon.json');
const iconLayer = join(root, 'assets/brand/AppIcon.icon/Assets/logo.png');
if (!existsSync(iconJson) || !existsSync(iconLayer)) {
  failures.push('AppIcon.icon bundle is missing icon.json or Assets/logo.png');
} else {
  expectFile('assets/brand/AppIcon.icon/Assets/logo.png', 1024, 1024);
}

if (existsSync(join(root, 'assets/brand/fire-o-mark.png'))) {
  failures.push('fire-o-mark.png must not be the icon source');
}

const foregroundPath = join(root, 'assets/brand/android-adaptive-foreground.png');
if (existsSync(foregroundPath)) {
  const png = readPng(foregroundPath);
  if (png.colorType !== 6) {
    failures.push('Android adaptive foreground must be RGBA');
  } else {
    const { pixels } = decodeRgba(png);
    const cx = (png.width - 1) / 2;
    const cy = (png.height - 1) / 2;
    const radius = png.width * 0.33;
    let outside = 0;
    for (let y = 0; y < png.height; y += 1) {
      for (let x = 0; x < png.width; x += 1) {
        const alpha = pixels[(y * png.width + x) * 4 + 3];
        if (alpha < 16) continue;
        const dx = x - cx;
        const dy = y - cy;
        if (dx * dx + dy * dy > radius * radius) {
          outside += 1;
        }
      }
    }
    if (outside > 0) {
      failures.push(
        `Android adaptive foreground has ${outside} pixels outside the 66% safe-zone circle`,
      );
    }
  }
}

const splashAndroidPath = join(root, 'assets/brand/splash-android.png');
if (existsSync(splashAndroidPath)) {
  const png = readPng(splashAndroidPath);
  if (png.colorType !== 6) {
    failures.push('Android splash asset must be RGBA');
  } else {
    const { pixels } = decodeRgba(png);
    const cx = (png.width - 1) / 2;
    const cy = (png.height - 1) / 2;
    const radius = png.width * (192 / 288 / 2);
    let outside = 0;
    for (let y = 0; y < png.height; y += 1) {
      for (let x = 0; x < png.width; x += 1) {
        const alpha = pixels[(y * png.width + x) * 4 + 3];
        if (alpha < 16) continue;
        const dx = x - cx;
        const dy = y - cy;
        if (dx * dx + dy * dy > radius * radius) {
          outside += 1;
        }
      }
    }
    if (outside > 0) {
      failures.push(
        `Android splash asset has ${outside} pixels outside the 192 dp safe circle`,
      );
    }
  }
}

if (failures.length > 0) {
  for (const failure of failures) {
    console.error(failure);
  }
  process.exit(1);
}

console.log('Icon checks passed.');
