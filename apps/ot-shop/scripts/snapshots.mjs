#!/usr/bin/env node
/**
 * Run Maestro screenshot flows and copy PNGs into docs/ot-shop/v<version>/.
 * Optionally archive the previous build first.
 *
 * Usage:
 *   node scripts/snapshots.mjs
 *   node scripts/snapshots.mjs --artifact path/to/OrganicTruth.app
 *   node scripts/snapshots.mjs --from qa-screenshots/latest
 */

import { spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
} from 'node:fs';
import { basename, join } from 'node:path';

const root = process.cwd();
const version = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version;
const snapshotDir = join(root, '..', '..', 'docs', 'ot-shop', `v${version}`);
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
if (!sourceDir) {
  const shots = spawnSync('npm', ['run', 'qa:screenshots'], {
    stdio: 'inherit',
    cwd: root,
  });
  if (shots.status !== 0) {
    process.exit(shots.status ?? 1);
  }
  sourceDir = join(root, 'qa-screenshots', 'latest');
}

mkdirSync(snapshotDir, { recursive: true });
const copied = walk(sourceDir);
for (const shot of copied) {
  cpSync(shot, join(snapshotDir, basename(shot)));
}
console.log(`Copied ${copied.length} screenshots into ${snapshotDir}`);
