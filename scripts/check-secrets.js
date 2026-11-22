#!/usr/bin/env node
/**
 * Secret scanner for the AdventureShare repo.
 *
 * Policy (enforced here):
 *  - NEVER hardcode secret material in frontend files: TOGETHER_API_KEY,
 *    Supabase `sb_secret_`/service-role keys, Stripe `sk_live_`/`sk_test_`
 *    secret keys, or raw JWTs. The frontend may only receive public values
 *    (anon key, publishable key) via EXPO_PUBLIC_* env vars.
 *  - Secrets belong ONLY in gitignored env files:
 *      backend/.env            (real secrets: SUPABASE_SERVICE_ROLE_KEY, sk_*, sb_secret_*)
 *      backend/.env.example    (placeholders only)
 *      frontend/.env           (public values only: anon key, publishable key)
 *
 * Usage:  node scripts/check-secrets.js        (exit 1 on any violation)
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');

const SKIP_DIRS = new Set([
  'node_modules', '.git', 'dist', 'web-build', '.expo', 'build', 'coverage',
]);
const SKIP_FILES = new Set(['package-lock.json', 'yarn.lock', 'package-lock.json.bak']);
const TEXT_EXTS = new Set([
  '.ts', '.tsx', '.js', '.jsx', '.json', '.md', '.sql', '.html', '.css',
  '.env', '.example', '.txt', '.yml', '.yaml', '', '.sh',
]);

// Files where real secrets are ALLOWED to live (gitignored or placeholder-only).
function isAllowedSecretLocation(relPath) {
  const norm = relPath.replace(/\\/g, '/');
  return norm === 'backend/.env' || norm === 'backend/.env.example';
}

// Is this a frontend file? (the strictest zone)
function isFrontend(relPath) {
  const norm = relPath.replace(/\\/g, '/');
  return norm === 'frontend' || norm.startsWith('frontend/');
}

const RULES = [
  {
    name: 'Supabase secret key (sb_secret_) hardcoded',
    test: (line) => /sb_secret_[A-Za-z0-9_-]{8,}/.test(line),
    allow: isAllowedSecretLocation, // backend/.env is the correct home for it
  },
  {
    name: 'TOGETHER_API_KEY referenced in frontend (must never appear there)',
    test: (line, rel) => isFrontend(rel) && /TOGETHER_API_KEY/.test(line),
    allow: () => false,
  },
  {
    name: 'TOGETHER_API_KEY hardcoded with a literal value (backend must read it from env)',
    test: (line, rel) =>
      !isFrontend(rel) && /TOGETHER_API_KEY\s*[:=]\s*['"][^'"]{8,}/.test(line),
    allow: (rel) => rel.replace(/\\/g, '/') === 'backend/.env',
  },
  {
    name: 'Stripe secret key (sk_live_/sk_test_) hardcoded',
    test: (line) => /sk_(live|test)_[A-Za-z0-9]{10,}/.test(line),
    allow: isAllowedSecretLocation,
  },
  {
    name: 'Supabase service-role key referenced in frontend (anon key only!)',
    test: (line, rel) => isFrontend(rel) && /service_role|SERVICE_ROLE/i.test(line),
    allow: () => false,
  },
  {
    name: 'Raw JWT hardcoded in source (keys belong in env files)',
    test: (line, rel) => {
      // Any *.env file is the legitimate home for key material (e.g. the
      // public anon key in frontend/.env). Source files may not contain JWTs.
      const norm = rel.replace(/\\/g, '/');
      if (/(^|\/)\.env($|\.)/.test(norm) || isAllowedSecretLocation(rel)) return false;
      return /eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}/.test(line);
    },
    allow: () => false,
  },
  {
    name: 'Generic hardcoded API key assignment in frontend source',
    test: (line, rel) =>
      isFrontend(rel) && /['"]?api[_-]?key['"]?\s*[:=]\s*['"][A-Za-z0-9_.-]{20,}['"]/i.test(line),
    allow: () => false,
  },
];

function walk(dir, base) {
  const results = [];
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return results;
  }
  for (const entry of entries) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const abs = path.join(dir, entry.name);
    const rel = path.relative(base, abs);
    if (entry.isDirectory()) {
      results.push(...walk(abs, base));
    } else if (!SKIP_FILES.has(entry.name)) {
      const ext = path.extname(entry.name).toLowerCase();
      if (TEXT_EXTS.has(ext)) results.push({ abs, rel });
    }
  }
  return results;
}

const files = [
  ...walk(path.join(ROOT, 'frontend'), ROOT),
  ...walk(path.join(ROOT, 'backend'), ROOT),
  ...walk(path.join(ROOT, 'scripts'), ROOT),
  { abs: path.join(ROOT, 'README.md'), rel: 'README.md' },
];

const violations = [];

for (const file of files) {
  let content;
  try {
    content = fs.readFileSync(file.abs, 'utf8');
  } catch {
    continue;
  }
  const lines = content.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    for (const rule of RULES) {
      if (rule.allow(file.rel)) continue;
      if (rule.test(lines[i], file.rel)) {
        violations.push(
          `[${rule.name}]\n    ${file.rel}:${i + 1}\n    ${lines[i].trim().slice(0, 120)}`,
        );
      }
    }
  }
}

if (violations.length > 0) {
  console.error(`\n❌ SECRET SCAN FAILED — ${violations.length} violation(s):\n`);
  for (const v of violations) console.error('  ' + v + '\n');
  console.error(
    'Move the secret into a gitignored env file (backend/.env) and read it via\n' +
      'process.env / ConfigService in backend code. Frontend files must only ever\n' +
      'reference public values (EXPO_PUBLIC_* anon/publishable keys).\n',
  );
  process.exit(1);
}

console.log('✅ Secret scan passed — no hardcoded secrets found in source.');
