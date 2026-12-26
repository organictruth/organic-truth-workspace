#!/usr/bin/env node
/**
 * Sanity-check the resolved Expo config for the strict validation stage.
 */

import { spawnSync } from 'node:child_process';

const result = spawnSync('npx', ['expo', 'config', '--type', 'public', '--json'], {
  encoding: 'utf8',
  cwd: process.cwd(),
});

if (result.status !== 0) {
  console.error(result.stderr || 'expo config failed');
  process.exit(result.status ?? 1);
}

const config = JSON.parse(result.stdout);
const failures = [];

if (config.ios?.bundleIdentifier !== 'shop.organictruth.app') {
  failures.push('iOS bundle identifier is not shop.organictruth.app');
}
if (config.android?.package !== 'shop.organictruth.app') {
  failures.push('Android package is not shop.organictruth.app');
}
if (config.scheme !== 'shop.81841127734.app') {
  failures.push('URL scheme is not shop.81841127734.app');
}
if (config.version !== '0.6.11') {
  failures.push(`version is ${config.version}, expected 0.6.11`);
}
if (config.ios?.icon !== './assets/brand/AppIcon.icon') {
  failures.push('iOS icon is not the AppIcon.icon bundle');
}
if (config.android?.adaptiveIcon?.backgroundColor !== '#FFFFFF') {
  failures.push('Android adaptive icon background is not #FFFFFF');
}

const cameraPlugin = (config.plugins ?? []).find(
  (plugin) => Array.isArray(plugin) && plugin[0] === 'expo-camera',
);
const cameraPermission =
  cameraPlugin?.[1]?.cameraPermission || config.ios?.infoPlist?.NSCameraUsageDescription;
if (!cameraPermission) {
  failures.push('camera permission string is missing');
}

const notificationPermission = config.ios?.infoPlist?.NSUserNotificationsUsageDescription;
if (!notificationPermission) {
  failures.push('notification permission string is missing');
}
if (
  !(config.android?.permissions ?? []).includes('android.permission.POST_NOTIFICATIONS')
) {
  failures.push('Android POST_NOTIFICATIONS permission is missing');
}

if (!config.ios?.privacyManifests?.NSPrivacyAccessedAPITypes?.length) {
  failures.push('iOS privacy manifest is missing');
}

const secureStorePlugin = (config.plugins ?? []).some(
  (plugin) =>
    plugin === 'expo-secure-store' ||
    (Array.isArray(plugin) && plugin[0] === 'expo-secure-store'),
);
if (!secureStorePlugin) {
  failures.push('expo-secure-store plugin is missing');
}

if (
  process.env.NODE_ENV === 'production' &&
  process.env.EXPO_PUBLIC_CATALOG_MODE === 'mock'
) {
  failures.push('mock catalog mode is set for a production check');
}

if (failures.length > 0) {
  for (const failure of failures) {
    console.error(failure);
  }
  process.exit(1);
}

console.log('Expo config sanity passed.');
