#!/usr/bin/env node
/**
 * Export a production JS bundle and fail if it exceeds the budget.
 */

import { spawnSync } from 'node:child_process';
import { readdirSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';

const BUDGET_BYTES = 8 * 1024 * 1024;
const outDir = join(process.cwd(), '.bundle-budget');

rmSync(outDir, { recursive: true, force: true });
const exported = spawnSync(
  'npx',
  ['expo', 'export', '--platform', 'android', '--output-dir', outDir],
  { stdio: 'inherit', cwd: process.cwd() },
);
if (exported.status !== 0) {
  process.exit(exported.status ?? 1);
}

function largestJs(dir) {
  let largest = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      largest = Math.max(largest, largestJs(path));
    } else if (entry.name.endsWith('.js') || entry.name.endsWith('.hbc')) {
      largest = Math.max(largest, statSync(path).size);
    }
  }
  return largest;
}

const size = largestJs(outDir);
console.log(`Largest JS bundle: ${(size / (1024 * 1024)).toFixed(2)} MB`);
if (size > BUDGET_BYTES) {
  console.error(`Bundle exceeds the ${BUDGET_BYTES / (1024 * 1024)} MB budget.`);
  process.exit(1);
}
