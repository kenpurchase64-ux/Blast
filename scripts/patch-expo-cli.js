#!/usr/bin/env node
/**
 * Patches @expo/cli (Expo SDK 50) for Windows + modern Node.js.
 *
 * Node 21+ lists some experimental builtins WITH a `node:` prefix
 * (e.g. `node:ffi`) in `module.builtinModules`. The CLI's
 * tapNodeShims() tries to create `.expo/metro/externals/node:ffi/`,
 * which is an invalid directory name on Windows (colon) and crashes
 * `expo start` with:
 *   Error: ENOENT: ... mkdir '...\.expo\metro\externals\node:ffi'
 *
 * This script strips colon-containing module ids from that list.
 * Idempotent — safe to run repeatedly (e.g. as a postinstall step).
 */
const fs = require('fs');
const path = require('path');

const target = path.join(
  __dirname,
  '..',
  'frontend',
  'node_modules',
  '@expo',
  'cli',
  'build',
  'src',
  'start',
  'server',
  'metro',
  'externals.js'
);

if (!fs.existsSync(target)) {
  console.log('[patch-expo-cli] target not found, skipping:', target);
  process.exit(0);
}

let source = fs.readFileSync(target, 'utf8');
const marker = '].sort();';
const patched = '].filter((x)=>!x.includes(":")).sort();';

if (source.includes(patched)) {
  console.log('[patch-expo-cli] already patched');
  process.exit(0);
}

if (!source.includes(marker)) {
  console.log('[patch-expo-cli] pattern not found (CLI may have been updated), skipping');
  process.exit(0);
}

fs.writeFileSync(target, source.replace(marker, patched));
console.log('[patch-expo-cli] patched @expo/cli externals.js for Windows');
