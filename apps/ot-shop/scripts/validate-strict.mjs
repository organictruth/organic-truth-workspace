#!/usr/bin/env node
/**
 * Strict automated validation. Any failed step fails the command.
 */

import { spawnSync } from 'node:child_process';

const steps = [
  ['tsc', ['--noEmit']],
  ['npx', ['eslint', '.', '--max-warnings', '0']],
  ['npx', ['prettier', '--check', '.']],
  ['npx', ['jest', '--coverage', '--coverageReporters=text-summary']],
  ['npx', ['expo-doctor']],
  ['node', ['scripts/check-config.mjs']],
  ['node', ['scripts/check-main-activity.mjs']],
  ['node', ['scripts/check-bundle-size.mjs']],
  ['npx', ['jest', '__tests__/contrast.test.ts']],
  ['node', ['scripts/check-ui-copy.mjs']],
  ['node', ['scripts/check-icons.mjs']],
];

for (const [command, args] of steps) {
  console.log(`\n> ${command} ${args.join(' ')}`);
  const result = spawnSync(command, args, { stdio: 'inherit', cwd: process.cwd() });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

console.log('\nStrict validation passed.');
