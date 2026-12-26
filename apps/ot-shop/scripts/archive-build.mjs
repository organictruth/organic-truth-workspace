#!/usr/bin/env node
/**
 * Archive the previous simulator or device build before installing a new one.
 *
 * Usage:
 *   node scripts/archive-build.mjs path/to/OrganicTruth.app
 *   node scripts/archive-build.mjs path/to/app.apk
 */

import { cpSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';

const artifact = process.argv[2];
if (!artifact || !existsSync(artifact)) {
  console.error(
    'Pass the current .app or .apk path to archive before installing a new build.',
  );
  process.exit(1);
}

const version = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
).version;
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const targetDir = join(process.cwd(), 'artifacts', `v${version}`, stamp);
mkdirSync(targetDir, { recursive: true });
cpSync(artifact, join(targetDir, basename(artifact)), { recursive: true });
console.log(`Archived ${artifact} to ${targetDir}`);
