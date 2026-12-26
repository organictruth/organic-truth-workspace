#!/usr/bin/env node
/**
 * Fail if shopper-facing copy contains LLC, Detroit, or worldwide.
 * The America/Detroit timezone identifier is not UI copy.
 */

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const roots = ['src'];
const banned = [/\bLLC\b/i, /\bDetroit\b/i, /\bworldwide\b/i];
const hits = [];

function walk(dir) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) {
      walk(path);
      continue;
    }
    if (!/\.(ts|tsx|json)$/.test(entry)) {
      continue;
    }
    const lines = readFileSync(path, 'utf8').split('\n');
    lines.forEach((line, index) => {
      if (line.includes('America/Detroit')) {
        return;
      }
      for (const pattern of banned) {
        if (pattern.test(line)) {
          hits.push(`${path}:${index + 1}: ${line.trim()}`);
        }
      }
    });
  }
}

for (const root of roots) {
  walk(root);
}

if (hits.length > 0) {
  console.error('Banned UI copy found:');
  for (const hit of hits) {
    console.error(hit);
  }
  process.exit(1);
}

console.log('UI copy check passed.');
