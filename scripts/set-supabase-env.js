#!/usr/bin/env node
/**
 * Point the AdventureShare app at a Supabase project without hand-editing env
 * files — and without keys ever entering git, chat, or source code.
 *
 * Usage:
 *   node scripts/set-supabase-env.js --url https://<ref>.supabase.co \
 *        --anon <anon-key> [--service <service-role-key>]
 *
 * Writes (both gitignored):
 *   backend/.env  -> SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
 *   frontend/.env -> EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_ANON_KEY
 */

const fs = require('fs');
const path = require('path');

const args = {};
{
  const argv = process.argv.slice(2);
  for (let i = 0; i < argv.length; i++) {
    const m = argv[i].match(/^--([a-zA-Z-]+)(?:=(.*))?$/);
    if (!m) continue;
    if (m[2] !== undefined) {
      args[m[1]] = m[2];               // --key=value
    } else if (i + 1 < argv.length && !argv[i + 1].startsWith('--')) {
      args[m[1]] = argv[++i];          // --key value
    } else {
      args[m[1]] = true;               // bare flag
    }
  }
}

const url = String(args.url || '').trim().replace(/\/+$/, '');
const anon = String(args.anon || '').trim();
const service = String(args.service || '').trim();

if (!url || !anon) {
  console.error(
    'Usage: node scripts/set-supabase-env.js --url <project-url> --anon <anon-key> [--service <service-role-key>]',
  );
  process.exit(1);
}

// Guard against accidentally re-pointing at the deleted/wrong project.
const KNOWN_BAD_REF = 'lopgolvewlpykwpeutxu';
if (url.includes(KNOWN_BAD_REF)) {
  console.error(
    `❌ "${KNOWN_BAD_REF}" is the DELETED (wrong) project. Use the kept project's URL instead.`,
  );
  process.exit(1);
}

// Guard against template placeholders being passed through as "real" values.
const PLACEHOLDER_RE = /YOUR-|<kept-ref>|\.\.\./i;
if (PLACEHOLDER_RE.test(url) || PLACEHOLDER_RE.test(anon) || PLACEHOLDER_RE.test(service)) {
  console.error(
    '❌ Those look like placeholder values, not real credentials.\n' +
      '\n' +
      'Copy the REAL values from the Supabase Dashboard:\n' +
      '  1. Project URL      -> Project Settings -> API -> "Project URL"\n' +
      '     (looks like https://abcdefghijklmnopqrst.supabase.co)\n' +
      '  2. anon key         -> same page -> "Project API keys" -> anon / publishable\n' +
      '     (a ~200-character token starting with eyJ… or sb_publishable_…)\n' +
      '  3. service_role key -> same page -> service_role / secret\n' +
      '\n' +
      'Then re-run this command with those values (keep the quotes):\n' +
      '  node scripts/set-supabase-env.js --url "<real project url>" --anon "<real anon key>" --service "<real service key>"',
  );
  process.exit(1);
}

if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url)) {
  console.warn(
    `⚠️  "${url}" does not look like a Supabase project URL (expected https://<ref>.supabase.co). Continuing anyway...`,
  );
}

const ROOT = path.join(__dirname, '..');

function upsertEnvLine(content, key, value) {
  const re = new RegExp(`^${key}=.*$`, 'm');
  if (re.test(content)) return content.replace(re, `${key}=${value}`);
  return `${content.replace(/\s*$/, '\n')}${key}=${value}\n`;
}

const backendEnvPath = path.join(ROOT, 'backend', '.env');
const frontendEnvPath = path.join(ROOT, 'frontend', '.env');

const backendEnv = fs.existsSync(backendEnvPath)
  ? fs.readFileSync(backendEnvPath, 'utf8')
  : '# Backend Environment Variables\n';
let backendOut = upsertEnvLine(backendEnv, 'SUPABASE_URL', url);
backendOut = upsertEnvLine(backendOut, 'SUPABASE_ANON_KEY', anon);
if (service) {
  backendOut = upsertEnvLine(backendOut, 'SUPABASE_SERVICE_ROLE_KEY', service);
}
fs.writeFileSync(backendEnvPath, backendOut);

const frontendEnv = fs.existsSync(frontendEnvPath)
  ? fs.readFileSync(frontendEnvPath, 'utf8')
  : '# Frontend environment (Expo inlines EXPO_PUBLIC_* vars at bundle time)\n';
let frontendOut = upsertEnvLine(frontendEnv, 'EXPO_PUBLIC_SUPABASE_URL', url);
frontendOut = upsertEnvLine(frontendOut, 'EXPO_PUBLIC_SUPABASE_ANON_KEY', anon);
fs.writeFileSync(frontendEnvPath, frontendOut);

console.log('✅ Supabase settings updated:');
console.log(`   backend/.env  -> SUPABASE_URL, SUPABASE_ANON_KEY${service ? ', SUPABASE_SERVICE_ROLE_KEY' : ' (service key not provided)'}`);
console.log('   frontend/.env -> EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_ANON_KEY');
console.log('');
console.log('Next steps:');
console.log("  1. Run backend/migrations/20261122_initial_schema.sql in THIS project's SQL Editor");
console.log('     (optionally 20261122_seed_demo_data.sql for demo rows)');
console.log('  2. Restart the API and check: curl http://localhost:3000/health  ->  "database": "up"');
