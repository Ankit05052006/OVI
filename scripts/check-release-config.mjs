#!/usr/bin/env node
// Release safety checks. Run before a web or Android release build.

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), 'utf8');
}

// 1. No secrets or debug build files in git.
const tracked = execFileSync('git', ['ls-files'], { cwd: root, encoding: 'utf8' })
  .split(/\r?\n/)
  .filter(Boolean);
const forbiddenTracked = tracked.filter((file) => {
  const base = path.basename(file);
  if (file === 'backend/.env.example') return false;
  if (base === '.env' || base.startsWith('.env.')) return true;
  if (/\.(jks|keystore)$/i.test(base)) return true;
  if (/^google-services\.json$/i.test(base)) return true;
  if (/firebase-service-account.*\.json$/i.test(base)) return true;
  if (/keystore\.properties$/i.test(base)) return true;
  return false;
});
if (forbiddenTracked.length > 0) {
  errors.push(`Tracked secret or build files: ${forbiddenTracked.join(', ')}`);
}

// 2. Android app config is locked down.
const app = JSON.parse(read('app.json')).expo;
if (app.android?.allowBackup !== false) errors.push('app.json: android.allowBackup must be false');
const blocked = app.android?.blockedPermissions ?? [];
if (!blocked.includes('android.permission.SYSTEM_ALERT_WINDOW')) {
  errors.push('app.json: block SYSTEM_ALERT_WINDOW');
}
if (!app.plugins?.includes('./plugins/with-flag-secure')) {
  errors.push('app.json: with-flag-secure plugin is missing');
}
if (!app.plugins?.includes('./plugins/with-release-signing')) {
  errors.push('app.json: with-release-signing plugin is missing');
}
if (JSON.stringify(app).includes('usesCleartextTraffic')) {
  errors.push('app.json must not set usesCleartextTraffic');
}

// 3. Release builds must not use preview flags or a plain HTTP API URL.
if (process.env.EXPO_PUBLIC_PREVIEW_FEATURES === '1') {
  errors.push('EXPO_PUBLIC_PREVIEW_FEATURES=1 is for tests only, not release builds');
}
const apiUrl = (process.env.EXPO_PUBLIC_API_URL ?? '').trim();
if (apiUrl && !apiUrl.startsWith('https://')) {
  errors.push(`EXPO_PUBLIC_API_URL must use https:// in a release build (got ${apiUrl})`);
}

// 4. Android release build must not allow cleartext traffic in the generated manifest.
const manifestPath = path.join(root, 'android/app/src/main/AndroidManifest.xml');
if (fs.existsSync(manifestPath)) {
  const manifest = fs.readFileSync(manifestPath, 'utf8');
  if (/android:usesCleartextTraffic\s*=\s*"true"/.test(manifest)) {
    errors.push('AndroidManifest.xml has usesCleartextTraffic="true"');
  }
  if (/android:debuggable\s*=\s*"true"/.test(manifest)) {
    errors.push('AndroidManifest.xml has android:debuggable="true"');
  }
}

if (errors.length > 0) {
  console.error(`Release config check FAILED (${errors.length}):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log('Release config check passed: no tracked secrets, locked-down app config, HTTPS-only API URL, preview flags off.');
