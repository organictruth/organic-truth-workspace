#!/usr/bin/env node
/**
 * Run Maestro screenshot flows and copy PNGs into docs/ot-shop/v<version>/.
 * Copies whatever was collected even when a flow fails, and writes an index.
 * Optionally archive the previous build first.
 *
 * Usage:
 *   node scripts/snapshots.mjs
 *   node scripts/snapshots.mjs --artifact path/to/OrganicTruth.app
 *   node scripts/snapshots.mjs --from qa-screenshots/latest
 *   node scripts/snapshots.mjs --out /tmp/ot-shop-snapshots
 */

import { spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { basename, join } from 'node:path';

const root = process.cwd();
const APP_ID = 'com.organictruth';

for (const entry of readdirSync(join(root, '.maestro'))) {
  if (!entry.endsWith('.yml')) {
    continue;
  }
  const flow = readFileSync(join(root, '.maestro', entry), 'utf8');
  if (!flow.startsWith(`appId: ${APP_ID}\n`)) {
    console.error(`${entry} does not use appId ${APP_ID}`);
    process.exit(1);
  }
}
const version = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version;
const outIndex = process.argv.indexOf('--out');
const snapshotDir =
  outIndex >= 0 && process.argv[outIndex + 1]
    ? process.argv[outIndex + 1]
    : join(root, '..', '..', 'docs', 'ot-shop', `v${version}`);
const fromIndex = process.argv.indexOf('--from');
const artifactIndex = process.argv.indexOf('--artifact');

function walk(dir, files = []) {
  if (!existsSync(dir)) {
    return files;
  }
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) {
      walk(path, files);
    } else if (entry.toLowerCase().endsWith('.png')) {
      files.push(path);
    }
  }
  return files;
}

if (artifactIndex >= 0) {
  const artifact = process.argv[artifactIndex + 1];
  const archived = spawnSync('node', ['scripts/archive-build.mjs', artifact], {
    stdio: 'inherit',
    cwd: root,
  });
  if (archived.status !== 0) {
    process.exit(archived.status ?? 1);
  }
}

let sourceDir = fromIndex >= 0 ? process.argv[fromIndex + 1] : '';
let maestroStatus = 0;
if (!sourceDir) {
  const shots = spawnSync('npm', ['run', 'qa:screenshots'], {
    stdio: 'inherit',
    cwd: root,
  });
  maestroStatus = shots.status ?? 1;
  sourceDir = join(root, 'qa-screenshots', 'latest');
}

mkdirSync(snapshotDir, { recursive: true });
const copied = walk(sourceDir).filter((shot) => basename(shot) !== 'index.txt');
const names = [];
for (const shot of copied) {
  const name = basename(shot);
  cpSync(shot, join(snapshotDir, name));
  names.push(name);
}

const failed = maestroStatus !== 0;
writeFileSync(
  join(snapshotDir, 'index.txt'),
  [
    `version: ${version}`,
    `screenshots: ${names.length}`,
    failed ? 'maestro: failed' : 'maestro: passed',
    ...names.sort(),
    '',
  ].join('\n'),
);
console.log(`Copied ${names.length} screenshots into ${snapshotDir}`);
if (failed) {
  console.error('Maestro reported failures. Copied the screenshots that were collected.');
  process.exit(maestroStatus);
}
