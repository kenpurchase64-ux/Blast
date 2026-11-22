#!/usr/bin/env node
/**
 * Validates that the env files contain REAL Supabase credentials (without
 * ever printing them) and that the project URL actually resolves.
 *
 * Usage:  node scripts/check-env.js
 * Exit 0 = envs look real and the URL resolves. Otherwise exit 1.
 * Output is safe to paste into chat — it never shows key values.
 */

const fs = require('fs');
const path = require('path');
const dns = require('dns').promises;

const ROOT = path.join(__dirname, '..');
const PLACEHOLDER_RE = /YOUR-|YOUR\b|<kept-ref>|<|\.\.\.|your-/i;

function parseEnv(file) {
  const map = {};
  try {
    const content = fs.readFileSync(file, 'utf8');
    for (const line of content.split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !line.trim().startsWith('#')) map[m[1]] = m[2].trim();
    }
  } catch {
    return null;
  }
  return map;
}

function describe(key, value, file) {
  const has = value !== undefined && value.length > 0;
  let status;
  if (!has) status = '❌ MISSING';
  else if (PLACEHOLDER_RE.test(value)) status = '❌ PLACEHOLDER (template text, not a real key)';
  else status = `✅ looks real (length ${value.length})`;
  console.log(`  ${file} :: ${key.padEnd(34)} ${status}`);
  return has && !status.includes('❌');
}

(async () => {
  let ok = true;

  // ---- backend/.env ----
  const backend = parseEnv(path.join(ROOT, 'backend', '.env'));
  console.log('backend/.env');
  if (!backend) {
    console.log('  ❌ file not found');
    ok = false;
  } else {
    ok = describe('SUPABASE_URL', backend.SUPABASE_URL, 'backend') && ok;
    ok = describe('SUPABASE_ANON_KEY', backend.SUPABASE_ANON_KEY, 'backend') && ok;
    ok = describe('SUPABASE_SERVICE_ROLE_KEY', backend.SUPABASE_SERVICE_ROLE_KEY, 'backend') && ok;
    if (backend.STRIPE_SECRET_KEY && PLACEHOLDER_RE.test(backend.STRIPE_SECRET_KEY)) {
      console.log('  backend/.env :: STRIPE_SECRET_KEY              ⚪ placeholder (fine for dev, needed for bookings)');
    }
  }

  // ---- frontend/.env ----
  const frontend = parseEnv(path.join(ROOT, 'frontend', '.env'));
  console.log('frontend/.env');
  if (!frontend) {
    console.log('  ❌ file not found');
    ok = false;
  } else {
    ok = describe('EXPO_PUBLIC_SUPABASE_URL', frontend.EXPO_PUBLIC_SUPABASE_URL, 'frontend') && ok;
    ok = describe('EXPO_PUBLIC_SUPABASE_ANON_KEY', frontend.EXPO_PUBLIC_SUPABASE_ANON_KEY, 'frontend') && ok;
  }

  // ---- DNS check on the project URL ----
  const url = (backend && backend.SUPABASE_URL) || (frontend && frontend.EXPO_PUBLIC_SUPABASE_URL) || '';
  console.log('');
  if (!url || PLACEHOLDER_RE.test(url)) {
    console.log('🌐 Project URL: ❌ still a placeholder — nothing to resolve');
    ok = false;
  } else {
    try {
      const host = new URL(url).hostname;
      await dns.lookup(host);
      console.log(`🌐 Project URL: ✅ ${host} resolves on DNS (project exists)`);
    } catch (e) {
      console.log(`🌐 Project URL: ❌ ${url} — DNS says "${e.code}". This host does not exist (wrong ref, or the project is paused/deleted).`);
      ok = false;
    }
  }

  console.log('');
  if (ok) {
    console.log('✅ Env files look real and the project URL resolves. Next: apply the schema (README → step 2).');
  } else {
    console.log('❌ Fix the items marked ❌ above, then re-run: node scripts/check-env.js');
    process.exit(1);
  }
})();
