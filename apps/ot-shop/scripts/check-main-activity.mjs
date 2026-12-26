#!/usr/bin/env node
/**
 * Fail if the deep-link capture is missing from the config plugin output,
 * or from a generated MainActivity.kt left by an earlier prebuild.
 */

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const { addLaunchIntentKeeper, APP_PACKAGE } = require('../plugins/withEarlyDeepLink.js');

const fixture = `class MainActivity : ReactActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(null)
  }
  override fun getMainComponentName(): String = "main"
}
`;

const generated = addLaunchIntentKeeper(fixture);
const required = [
  'setIntent(intent)',
  'OtPendingLinkModule.capture(intent)',
  'override fun onNewIntent',
];

function missing(source, label) {
  return required
    .filter((needle) => !source.includes(needle))
    .map((needle) => `${label} is missing ${needle}`);
}

const failures = missing(generated, 'plugin output');

function findMainActivities(dir, found = []) {
  if (!statSync(dir, { throwIfNoEntry: false })) {
    return found;
  }
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) {
      findMainActivities(path, found);
    } else if (entry === 'MainActivity.kt') {
      found.push(path);
    }
  }
  return found;
}

for (const path of findMainActivities('android')) {
  const source = readFileSync(path, 'utf8');
  failures.push(...missing(source, path));
  if (!source.includes(`package ${APP_PACKAGE}`)) {
    failures.push(`${path} is not in package ${APP_PACKAGE}`);
  }
}

if (failures.length > 0) {
  for (const failure of failures) {
    console.error(failure);
  }
  process.exit(1);
}

console.log('MainActivity deep-link capture check passed.');
