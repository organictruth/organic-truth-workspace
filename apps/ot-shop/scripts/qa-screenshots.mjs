#!/usr/bin/env node
/**
 * Run Maestro and copy screenshots into one local folder for visual review.
 * Nothing is uploaded.
 *
 * Usage:
 *   node scripts/qa-screenshots.mjs
 *   node scripts/qa-screenshots.mjs --collect-only
 */

import { spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { basename, join, relative } from 'node:path';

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
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const reviewDir = join(root, 'qa-screenshots', stamp);
const maestroDir = join(reviewDir, 'maestro-output');
const collectOnly = process.argv.includes('--collect-only');
const artifactIndex = process.argv.indexOf('--artifact');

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

mkdirSync(maestroDir, { recursive: true });

let maestroStatus = 0;
if (!collectOnly) {
  const result = spawnSync(
    'maestro',
    ['test', '.maestro', `--test-output-dir=${maestroDir}`],
    { stdio: 'inherit', cwd: root },
  );
  if (result.error) {
    console.error('Maestro is not installed or could not start.');
    process.exit(1);
  }
  maestroStatus = result.status ?? 1;
}

const shots = walk(maestroDir);
const copied = [];
for (const shot of shots) {
  const relativePath = relative(maestroDir, shot).replace(/[\\/]/g, '__');
  const target = join(reviewDir, relativePath || basename(shot));
  cpSync(shot, target);
  copied.push(basename(target));
}

writeFileSync(
  join(reviewDir, 'index.txt'),
  [
    `screenshots: ${copied.length}`,
    maestroStatus === 0 ? 'maestro: passed' : 'maestro: failed',
    ...copied,
    '',
  ].join('\n'),
);

const latest = join(root, 'qa-screenshots', 'latest');
rmSync(latest, { recursive: true, force: true });
mkdirSync(latest, { recursive: true });
for (const name of copied) {
  cpSync(join(reviewDir, name), join(latest, name));
}
writeFileSync(
  join(latest, 'index.txt'),
  [
    `screenshots: ${copied.length}`,
    maestroStatus === 0 ? 'maestro: passed' : 'maestro: failed',
    ...copied,
    '',
  ].join('\n'),
);

console.log(`Collected ${copied.length} screenshots into ${latest}`);
if (!collectOnly && maestroStatus !== 0) {
  process.exit(maestroStatus);
}
